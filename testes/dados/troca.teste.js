// A troca de treinos entre o aparelho e a conta, com um banco de mentira. Nenhuma conta de verdade entra aqui.
import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';
import { NOMES, leObjeto } from '../../app/dados/aparelho.js';
import { Nuvem } from '../../app/dados/nuvem.js';
import { Troca } from '../../app/dados/troca.js';
import { caderno, exercicio, registro, rodada } from '../apoio/caderno.js';
import { criaAparelho, define } from '../apoio/pagina.js';
import { criaBanco, criaSupabaseFalso } from '../apoio/supabase-falso.js';

const EMAIL = 'ana@teste.app';
mock.timers.enable({ apis: ['setTimeout'] });
globalThis.location = { hash: '', origin: 'https://app.teste', pathname: '/', search: '' };
define('navigator', { onLine: true });
let banco;

/** Um aparelho da mesma conta, com o próprio caderno e a própria memória. */
function aparelho(meu = caderno({ workouts: [] })) {
  const memoria = criaAparelho(), avisos = [];
  globalThis.supabase = criaSupabaseFalso(banco);
  const troca = new Troca(new Nuvem()), usa = (funcao) => () => {
    globalThis.localStorage = memoria;
    return funcao();
  };
  const liga = usa(() => troca.comeca('pessoa-1', meu, (aviso) => avisos.push(aviso)));
  liga();
  return { meu, troca, avisos, liga, busca: usa(() => troca.busca()), sobe: usa(() => troca.sobe()), copia: usa(() => leObjeto(NOMES.nuvem('pessoa-1'))) };
}

const comTreino = () => caderno({ sessions: [rodada({ closedAt: 1.7e12 })], logs: [registro({ loads: [40, 42.5, null] })] });
const nomes = (tabela) => banco.linhas(tabela, EMAIL).map(({ name }) => name);

beforeEach(() => {
  banco = criaBanco();
  banco.criaConta(EMAIL, 'segredo');
});

test('o que está no aparelho sobe, e outro aparelho recebe igual', async () => {
  const celular = aparelho(comTreino());
  celular.meu.sessions.push(rodada({ id: 'luta', kind: 'free', wid: null, name: 'Jiu-jitsu', closedAt: 1.7e12, minutes: 90, details: { tipo: 'bjj', kimono: true, rolas: 5, golpes: ['Armlock'] } }));
  assert.deepEqual(await celular.busca(), { ok: true, mudou: false, contaVazia: true });
  const tablet = aparelho();
  assert.deepEqual(await tablet.busca(), { ok: true, mudou: true, contaVazia: false });
  assert.deepEqual(tablet.meu.workouts, [{ id: 'peito', name: 'Peito', example: false, exercises: [exercicio()] }]);
  assert.deepEqual(tablet.meu.logs[0], { ...registro({ loads: [40, 42.5, null] }), km: null });
  assert.deepEqual(tablet.meu.sessions[1].details, { tipo: 'bjj', kimono: true, rolas: 5, golpes: ['Armlock'] });
});

test('buscar de novo sem ter mudado nada não grava nem apaga nada', async () => {
  const celular = aparelho(comTreino());
  await celular.busca();
  banco.pedidos.length = 0;
  assert.equal((await celular.busca()).mudou, false);
  assert.deepEqual(banco.pedidos.filter(({ acao }) => acao !== 'le'), []);
  assert.equal(celular.troca.faltando(), 0);
});

test('apagado num aparelho some no outro', async () => {
  const celular = aparelho(comTreino()), tablet = aparelho();
  await celular.busca();
  await tablet.busca();
  Object.assign(celular.meu, { workouts: [], sessions: [], logs: [] });
  await celular.sobe();
  assert.deepEqual(['workouts', 'exercises', 'sessions', 'exercise_logs'].map((tabela) => banco.linhas(tabela, EMAIL).length), [0, 0, 0, 0]);
  await tablet.busca();
  assert.deepEqual([tablet.meu.workouts, tablet.meu.sessions, tablet.meu.logs], [[], [], []]);
});

test('apagado aqui sem internet não volta quando o app abre de novo, e sai da conta', async () => {
  const celular = aparelho(comTreino());
  await celular.busca();
  celular.meu.logs = [];
  banco.semInternet = true;
  await celular.sobe();
  banco.semInternet = false;
  assert.equal(banco.linhas('exercise_logs', EMAIL).length, 1, 'ainda está na conta');
  celular.liga();
  assert.deepEqual(await celular.busca(), { ok: true, mudou: false, contaVazia: false });
  assert.deepEqual([celular.meu.logs, banco.linhas('exercise_logs', EMAIL)], [[], []]);
});

test('apagado em outro aparelho, mas mexido aqui depois da última troca: fica o daqui', async () => {
  const celular = aparelho(comTreino()), tablet = aparelho();
  await celular.busca();
  await tablet.busca();
  tablet.meu.workouts = [];
  await tablet.sobe();
  celular.meu.workouts[0].name = 'Peito e ombro';
  await celular.busca();
  assert.deepEqual([celular.meu.workouts.map(({ name }) => name), nomes('workouts')], [['Peito e ombro'], ['Peito e ombro']]);
});

test('os dois mexeram na mesma coisa: vale o último que subiu', async () => {
  const celular = aparelho(comTreino()), tablet = aparelho();
  await celular.busca();
  await tablet.busca();
  celular.meu.workouts[0].name = 'Do celular';
  tablet.meu.workouts[0].name = 'Do tablet';
  await celular.sobe();
  await tablet.busca();
  assert.deepEqual(nomes('workouts'), ['Do tablet']);
  await celular.busca();
  assert.equal(celular.meu.workouts[0].name, 'Do tablet');
});

test('cada um criou um treino: ficam os dois', async () => {
  const celular = aparelho(comTreino()), tablet = aparelho();
  tablet.meu.workouts.push({ id: 'costas', name: 'Costas', exercises: [exercicio('normal', { id: 'remada', name: 'Remada' })] });
  await celular.busca();
  await tablet.busca();
  await celular.busca();
  assert.deepEqual(celular.meu.workouts.map(({ name }) => name).sort(), ['Costas', 'Peito']);
});

test('sem internet fica guardado, conta o que falta e sobe sozinho depois', async () => {
  const celular = aparelho(comTreino());
  banco.semInternet = true;
  assert.deepEqual(await celular.busca(), { ok: false });
  assert.deepEqual(celular.avisos.at(-1), { situacao: 'semInternet', faltando: 5 });
  assert.equal(celular.meu.workouts.length, 1, 'nada some do aparelho');
  banco.semInternet = false;
  mock.timers.tick(30e3);
  mock.timers.tick(0);
  for (let i = 0; i < 100; i++) await null;
  assert.deepEqual(nomes('workouts'), ['Peito']);
  assert.deepEqual(celular.avisos.at(-1), { situacao: 'ok', faltando: 0 });
});

test('a internet caiu no meio: o que já subiu não sobe de novo', async () => {
  const celular = aparelho(comTreino());
  banco.antesDe = ({ tabela, acao }) => { banco.semInternet = tabela === 'sessions' && acao === 'grava'; };
  await celular.sobe();
  assert.deepEqual([nomes('workouts'), nomes('sessions')], [['Peito'], []]);
  banco.antesDe = () => {};
  banco.semInternet = false;
  banco.pedidos.length = 0;
  await celular.sobe();
  assert.deepEqual(banco.pedidos.filter(({ acao }) => acao === 'grava').map(({ tabela }) => tabela), ['sessions', 'exercise_logs']);
});

test('sair da conta no meio da troca não deixa cópia para trás nem apaga nada da conta', async () => {
  const celular = aparelho(comTreino());
  await celular.busca();
  celular.meu.workouts[0].name = 'Novo nome';
  banco.antesDe = () => {
    celular.troca.para();
    celular.troca.esquece('pessoa-1');
  };
  await celular.sobe();
  assert.equal(celular.copia(), null);
  assert.equal(banco.linhas('exercise_logs', EMAIL).length, 1);
});

test('sair da conta no meio da busca não traz os treinos de volta para o aparelho', async () => {
  await aparelho(comTreino()).busca();
  const celular = aparelho();
  banco.antesDe = ({ tabela }) => { if (tabela === 'exercise_logs') celular.troca.para(); };
  assert.deepEqual(await celular.busca(), { ok: false });
  assert.deepEqual([celular.meu.workouts, celular.meu.logs, celular.copia()], [[], [], null]);
});

test('voltar à conta num aparelho limpo traz tudo e não apaga nada', async () => {
  await aparelho(comTreino()).busca();
  const limpo = aparelho();
  await limpo.busca();
  assert.deepEqual([limpo.meu.logs.length, banco.linhas('exercise_logs', EMAIL).length], [1, 1]);
  assert.deepEqual(banco.pedidos.filter(({ acao }) => acao === 'apaga'), []);
});

test('os ajustes: o que mudou aqui sobe, e o que mudou lá desce', async () => {
  const celular = aparelho(comTreino()), tablet = aparelho();
  celular.meu.settings.theme = 'dark';
  await celular.busca();
  await tablet.busca();
  assert.equal(tablet.meu.settings.theme, 'dark');
  tablet.meu.settings.theme = 'light';
  await tablet.sobe();
  await celular.busca();
  assert.equal(celular.meu.settings.theme, 'light');
});

test('o ajuste mudado aqui e ainda não enviado ganha do que está na conta', async () => {
  const celular = aparelho(comTreino());
  await celular.busca();
  assert.equal(banco.perfis[0].settings.theme, 'auto');
  celular.meu.settings.theme = 'dark';
  await celular.busca();
  assert.deepEqual([celular.meu.settings.theme, banco.perfis[0].settings.theme], ['dark', 'dark']);
});

test('mais de mil registros sobem em partes e voltam todos', async () => {
  const celular = aparelho(comTreino());
  celular.meu.logs = Array.from({ length: 1001 }, (_, i) => registro({ id: `r${i}`, ts: 1.7e12 + i }));
  await celular.busca();
  assert.deepEqual(banco.pedidos.filter(({ tabela, acao }) => tabela === 'exercise_logs' && acao === 'grava').map(({ quantos }) => quantos), [400, 400, 201]);
  const tablet = aparelho();
  await tablet.busca();
  assert.equal(tablet.meu.logs.length, 1001);
});

test('uma conta não vê nem mexe no caderno da outra', async () => {
  banco.criaConta('bia@teste.app', 'segredo');
  await aparelho(comTreino()).busca();
  assert.deepEqual(banco.linhas('workouts', 'bia@teste.app'), []);
});

test('a cópia guardada é texto por texto a do app antigo, para não subir tudo de novo', async () => {
  const celular = aparelho(comTreino());
  await celular.busca();
  const { v, tenant, rows } = celular.copia();
  assert.deepEqual([v, tenant], [1, 'caderno-1']);
  assert.equal(rows.workouts.peito, '{"example":false,"id":"peito","name":"Peito","position":0}');
  assert.equal(rows.exercises.supino, '{"blocks":3,"goal":0,"id":"supino","name":"Supino","position":0,"reps":10,"rest":90,"tech":"normal","workout_id":"peito"}');
  assert.equal(rows.sessions['rodada-1'], `{"below":false,"below_note":null,"below_reasons":[],"closed_at":"2023-11-14T22:13:20.000Z","id":"rodada-1","kind":"workout","minutes":null,"name":"Peito","note":null,"started_at":"${new Date(rodada().startedAt).toISOString()}","workout_id":"peito"}`);
  assert.equal(rows.exercise_logs.r1, `{"cfg":{"blocks":3,"goal":0,"lastMax":false,"mode":"sets","reps":10,"repsMin":null,"rest":90,"tech":"normal"},"day":"2026-10-20","done_at":"${new Date(registro().ts).toISOString()}","exercise_id":"supino","fail_block":null,"id":"r1","km":null,"load":40,"loads":[40,42.5,null],"name":"Supino","next_load":42,"reps":[10,10,10],"session_id":"rodada-1","tech":"normal","total":30,"verdict":"up","workout_id":"peito"}`);
});
