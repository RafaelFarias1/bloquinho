// Passos 4 e 5 da ficha: quem já usa o app abre a versão nova conectado, com os treinos antigos,
// e nada da conta muda sozinho. O que está guardado aqui tem o formato que o app antigo deixou.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { abreApp } from '../apoio/pagina.js';
import { criaBanco, criaSupabaseFalso } from '../apoio/supabase-falso.js';

const EMAIL = 'ana@teste.app', banco = criaBanco();
const cfg = { tech: 'normal', mode: 'sets', lastMax: false, blocks: 3, reps: 10, rest: 90, goal: 0, repsMin: null };
const TREINO = { id: 'w1', name: 'Peito', example: false, exercises: [{ id: 'e1', name: 'Supino', tech: 'normal', blocks: 3, reps: 10, rest: 90, goal: 0 }] };
const RODADA = { id: 's1', kind: 'workout', wid: 'w1', name: 'Peito', startedAt: 1792670400000, closedAt: 1792674000000, minutes: null, note: null, below: false, reasons: [], reasonNote: null, details: null };
const REGISTRO = { id: 'l1', sid: 's1', wid: 'w1', eid: 'e1', ts: 1792674000000, day: '2026-10-22', name: 'Supino', tech: 'normal', cfg, load: 40, loads: [40, 40, 40], reps: [10, 10, 10], total: 30, km: null, verdict: 'up', failBlock: null, next: 42 };
const ATIVIDADE = { id: 's0', kind: 'free', wid: null, name: 'Corrida', startedAt: 1792497600000, closedAt: 1792497600000, minutes: 45, note: null };
const AJUSTES = { sound: false, voice: true, hideHow: true, seeded: true, theme: 'dark' };

/** As linhas do banco, e a cópia delas em texto que o app antigo guardou na última troca. */
const LINHAS = {
  workouts: { example: false, id: 'w1', name: 'Peito', position: 0 },
  exercises: { blocks: 3, goal: 0, id: 'e1', name: 'Supino', position: 0, reps: 10, rest: 90, tech: 'normal', workout_id: 'w1' },
  sessions: { below: false, below_note: null, below_reasons: [], closed_at: '2026-10-22T13:00:00.000Z', id: 's1', kind: 'workout', minutes: null, name: 'Peito', note: null, started_at: '2026-10-22T12:00:00.000Z', workout_id: 'w1' },
  exercise_logs: {
    cfg: { blocks: 3, goal: 0, lastMax: false, mode: 'sets', reps: 10, repsMin: null, rest: 90, tech: 'normal' }, day: '2026-10-22', done_at: '2026-10-22T13:00:00.000Z',
    exercise_id: 'e1', fail_block: null, id: 'l1', km: null, load: 40, loads: [40, 40, 40], name: 'Supino', next_load: 42, reps: [10, 10, 10], session_id: 's1', tech: 'normal', total: 30, verdict: 'up', workout_id: 'w1',
  },
};
const COPIA = {
  v: 1, tenant: 'caderno-1', settings: '{"hideHow":true,"seeded":true,"sound":false,"theme":"dark","voice":true}',
  rows: Object.fromEntries(Object.entries(LINHAS).map(([tabela, linha]) => [tabela, { [linha.id]: JSON.stringify(linha) }])),
};
/** Uma corrida anotada dois dias antes do treino, no aparelho e na conta. */
const NA_CONTA = { ...LINHAS.sessions, id: 's0', kind: 'free', name: 'Corrida', minutes: 45, started_at: '2026-10-20T12:00:00.000Z', closed_at: '2026-10-20T12:00:00.000Z', workout_id: null };
COPIA.rows.sessions.s0 = JSON.stringify(NA_CONTA);
const SERIE = { wid: 'w1', eid: 'e1', sid: 's2', newSession: true, phase: 'work', phaseAt: 1, load: 42, loads: [42], reps: [10], animIdx: 0, slap: true, ask: null };

let pagina, agora;
before(async () => {
  agora = new Date(2026, 9, 24, 19, 30).getTime();
  const { id } = banco.criaConta(EMAIL, 'segredo');
  banco.perfis[0].settings = AJUSTES;
  for (const [tabela, linha] of Object.entries(LINHAS)) banco.tabelas[tabela].push({ tenant_id: 'caderno-1', ...linha });
  banco.tabelas.sessions.push({ tenant_id: 'caderno-1', ...NA_CONTA });
  const aberta = { ...RODADA, id: 's2', startedAt: agora - 60e3, closedAt: null };
  banco.tabelas.sessions.push({ tenant_id: 'caderno-1', ...LINHAS.sessions, id: 's2', started_at: new Date(agora - 60e3).toISOString(), closed_at: null });
  COPIA.rows.sessions.s2 = JSON.stringify({ ...LINHAS.sessions, id: 's2', started_at: new Date(agora - 60e3).toISOString(), closed_at: null });
  pagina = await abreApp({
    agora, supabase: criaSupabaseFalso(banco), guardado: {
      'bloquinho:auth': JSON.stringify({ access_token: 'x', user: { id, email: EMAIL } }),
      [`bloquinho:u:${id}`]: JSON.stringify({ workouts: [TREINO], logs: [REGISTRO], sessions: [ATIVIDADE, RODADA, aberta], settings: AJUSTES }),
      [`bloquinho:u:${id}:nuvem`]: JSON.stringify(COPIA),
      'bloquinho:run': JSON.stringify({ ...SERIE, savedAt: agora - 60e3 }),
      'bloquinho:theme': 'dark',
      'bloquinho:install-seen': '1',
    },
  });
  await pagina.passa(5000);
});

test('abre conectado e volta para a série que estava no meio', () => {
  assert.match(pagina.texto, /1 de 1 Mais Supino 42 kg 10 reps Série 2 de 3/);
});

test('só de abrir, nada sobe e nada se apaga na conta', () => {
  assert.ok(banco.pedidos.length > 0, 'falou com a conta');
  assert.deepEqual(banco.pedidos.filter(({ acao }) => acao !== 'le'), []);
});

test('termina a série que começou na versão antiga', async () => {
  await pagina.toca('abre-mais');
  await pagina.toca('encerra-serie');
  await pagina.tocaComCalma('anota-exercicio');
  await pagina.passa(1000);
  assert.deepEqual(banco.linhas('exercise_logs', EMAIL).map(({ id, load, reps }) => [id === 'l1', load, reps]), [[true, 40, [10, 10, 10]], [false, 42, [10]]]);
});

test('os treinos e as atividades antigas estão no calendário e no histórico', async () => {
  assert.match(pagina.texto, /menos que no treino de 22\/10/, 'fez menos que da outra vez');
  await pagina.toca('fecha-resultado');
  await pagina.toca('abre-treino');
  await pagina.toca('historico');
  assert.match(pagina.texto, /2 registros/);
  assert.match(pagina.texto, /22\/10 40 kg 10 10 10/);
  await pagina.toca('abre-treino');
  await pagina.toca('volta-para-hoje');
  await pagina.toca('calendario', { d: '2026-10-22' });
  assert.match(pagina.texto, /Quinta, 22 Treino: Peito .*Peito Às 12:00, 1 de 1 exercícios\./);
  await pagina.toca('escolhe-dia', { d: '2026-10-20' });
  assert.match(pagina.texto, /Terça, 20 Treino: Corrida .*Corrida 45 min/);
});

test('se a sessão acabar, o app avisa e a conta continua com tudo', async () => {
  banco.acabaSessao();
  await pagina.passa(1);
  assert.equal(pagina.aviso, 'Sua sessão acabou. Entra de novo.');
  assert.match(pagina.texto, /Entrar Criar conta/);
  assert.equal(banco.linhas('exercise_logs', EMAIL).length, 2);
});
