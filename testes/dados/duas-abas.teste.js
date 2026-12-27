// O app aberto em duas abas na mesma conta: nenhuma apaga o que a outra guardou. Os números são os passos da ficha.
import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';
import { NOMES, guarda, leObjeto } from '../../app/dados/aparelho.js';
import { abreAba } from '../apoio/abas.js';
import { exercicio, registro, rodada } from '../apoio/caderno.js';
import { criaAparelho, define } from '../apoio/pagina.js';
import { criaBanco, criaSupabaseFalso } from '../apoio/supabase-falso.js';

const EMAIL = 'ana@teste.app', ANA = { id: 'pessoa-1', email: EMAIL }, CADERNO = NOMES.caderno(ANA.id);
mock.timers.enable({ apis: ['setTimeout'] });
globalThis.location = { hash: '', origin: 'https://app.teste', pathname: '/', search: '' };
let banco, uma, outra;

const naConta = (tabela) => banco.linhas(tabela, EMAIL).map(({ name }) => name).sort();
const noAparelho = () => leObjeto(CADERNO).workouts.map(({ name }) => name);
const cria = (aba, nome) => aba.daNomeAoTreino(aba.criaTreino().id, nome);

/** Fecha as duas abas e abre o app de novo. */
async function abreDeNovo() {
  uma.fecha();
  outra.fecha();
  const nova = await abreAba(ANA);
  assert.equal((await nova.troca.busca()).ok, true);
  return nova;
}

beforeEach(async () => {
  define('navigator', { onLine: true });
  banco = criaBanco();
  banco.criaConta(EMAIL, 'segredo');
  globalThis.supabase = criaSupabaseFalso(banco);
  globalThis.localStorage = criaAparelho();
  guarda(CADERNO, {
    workouts: [
      { id: 'peito', name: 'Peito', exercises: [exercicio(), exercicio('normal', { id: 'crucifixo', name: 'Crucifixo' })] },
      { id: 'pernas', name: 'Pernas', exercises: [exercicio('normal', { id: 'leg', name: 'Leg press' })] },
    ],
    logs: [registro()], sessions: [rodada({ closedAt: 1.7e12 })], settings: { seeded: true },
  });
  [uma, outra] = [await abreAba(ANA), await abreAba(ANA)];
  await uma.troca.busca();
  await outra.troca.busca();
});

test('1 e 2: o treino criado em uma aba e o ajuste mudado na outra ficam no aparelho, na conta e em outro aparelho', async () => {
  cria(outra, 'Costas');
  await outra.troca.sobe();
  banco.semInternet = true;
  uma.mudaAjustes({ theme: 'dark' });
  assert.deepEqual(noAparelho(), ['Peito', 'Pernas', 'Costas']);
  await uma.troca.sobe(0);
  banco.semInternet = false;
  const nova = await abreDeNovo();
  assert.deepEqual([nova.nomes(), nova.caderno.settings.theme], [['Peito', 'Pernas', 'Costas'], 'dark']);
  assert.deepEqual([naConta('workouts'), banco.perfis[0].settings.theme], [['Costas', 'Peito', 'Pernas'], 'dark']);
  globalThis.localStorage = criaAparelho();
  const tablet = await abreAba(ANA);
  await tablet.troca.busca();
  assert.deepEqual([tablet.nomes(), tablet.caderno.settings.theme], [['Peito', 'Pernas', 'Costas'], 'dark']);
});

test('o treino que ainda não subiu também não some, nem quando a outra aba só busca novidades na conta', async () => {
  cria(outra, 'Costas');
  await uma.troca.busca();
  assert.deepEqual([noAparelho(), uma.nomes(), naConta('workouts')], [['Peito', 'Pernas', 'Costas'], ['Peito', 'Pernas', 'Costas'], ['Costas', 'Peito', 'Pernas']]);
});

test('três abas: registro, treino e ajustes diferentes ficam todos', async () => {
  const terceira = await abreAba(ANA);
  const { rodada: aberta } = uma.comecaRodada('peito');
  uma.anotaExercicio({ wid: 'peito', eid: 'supino', sid: aberta.id, load: 50, loads: [50], reps: [8] });
  outra.mudaAjustes({ sound: false });
  terceira.mudaAjustes({ theme: 'dark' });
  terceira.trocaNumero('pernas', 'leg', 'reps', 15);
  const { caderno } = await abreDeNovo();
  assert.deepEqual([caderno.logs.map(({ load }) => load), caderno.settings.sound, caderno.settings.theme], [[40, 50], false, 'dark']);
  assert.equal(caderno.workouts[1].exercises[0].reps, 15);
  assert.equal(banco.linhas('exercise_logs', EMAIL).length, 2);
});

test('3: o mesmo treino com dois nomes fica com o último guardado, e só o nome dele muda', async () => {
  uma.daNomeAoTreino('peito', 'Da primeira');
  uma.trocaNumero('peito', 'crucifixo', 'reps', 12);
  cria(uma, 'Costas');
  outra.daNomeAoTreino('peito', 'Da segunda');
  const nova = await abreDeNovo();
  assert.deepEqual(nova.nomes(), ['Da segunda', 'Pernas', 'Costas']);
  assert.equal(nova.treino('Da segunda').exercises[1].reps, 12);
  assert.deepEqual(naConta('workouts'), ['Costas', 'Da segunda', 'Pernas']);
});

test('a ordem dos exercícios mudada em uma aba fica, com o exercício criado na outra', async () => {
  const { id } = outra.acrescentaExercicio('peito');
  uma.moveExercicio('peito', 'crucifixo', -1);
  const { caderno } = await abreDeNovo();
  assert.deepEqual(caderno.workouts[0].exercises.map((um) => um.id), ['crucifixo', id, 'supino']);
});

test('4: o treino apagado continua apagado quando a outra aba guarda outra coisa, e ela deixa de mostrar', async () => {
  uma.apagaTreino('peito');
  outra.mudaAjustes({ theme: 'dark' });
  assert.deepEqual([noAparelho(), outra.nomes()], [['Pernas'], ['Peito', 'Pernas']], 'a outra ainda mostra');
  assert.equal(outra.volta(), true);
  assert.deepEqual(outra.nomes(), ['Pernas']);
  await outra.troca.busca();
  assert.deepEqual([naConta('workouts'), naConta('exercises')], [['Pernas'], ['Leg press']]);
  assert.equal(outra.caderno.logs.length, 1, 'o que já foi feito fica no calendário');
});

const MUDANCAS = {
  'o nome do treino': (aba) => aba.daNomeAoTreino('peito', 'Peito novo'),
  'um exercício': (aba) => aba.trocaNumero('peito', 'crucifixo', 'reps', 12),
  'a ordem': (aba) => aba.moveExercicio('peito', 'crucifixo', -1),
  'fazer o treino': (aba) => aba.comecaRodada('peito'),
};
for (const [oque, muda] of Object.entries(MUDANCAS)) {
  for (const jaSubiu of [true, false]) {
    test(`5: apagar em uma aba e mudar na outra (${oque}) traz o treino inteiro de volta, ${jaSubiu ? 'já apagado na conta' : 'antes de apagar na conta'}`, async () => {
      uma.apagaTreino('peito');
      if (jaSubiu) await uma.troca.sobe();
      assert.equal(naConta('workouts').length, jaSubiu ? 1 : 2);
      muda(outra);
      const certo = outra.caderno.workouts[0];
      await outra.troca.sobe();
      const nova = await abreDeNovo();
      const volta = nova.caderno.workouts[0];
      assert.deepEqual([volta.name, volta.exercises], [certo.name, certo.exercises]);
      assert.deepEqual(naConta('exercises'), ['Crucifixo', 'Leg press', 'Supino']);
      assert.equal(uma.volta(), true);
      assert.equal(uma.nomes().length, 2, 'e volta também para a aba que apagou');
    });
  }
}

test('mudar primeiro e apagar depois: fica apagado, com o exercício que a outra aba criou nele', async () => {
  uma.daNomeAoTreino('peito', 'Peito novo');
  uma.daNomeAoExercicio('peito', uma.acrescentaExercicio('peito').id, 'Paralela');
  await uma.troca.sobe();
  outra.apagaTreino('peito');
  const nova = await abreDeNovo();
  assert.deepEqual([nova.nomes(), naConta('workouts'), naConta('exercises')], [['Pernas'], ['Pernas'], ['Leg press']]);
});

test('apagar outro treino não mexe com o que foi apagado na outra aba', async () => {
  uma.apagaTreino('peito');
  outra.apagaTreino('pernas');
  assert.deepEqual([(await abreDeNovo()).nomes(), naConta('workouts')], [[], []]);
});

test('o registro anotado em uma aba não perde a rodada que a outra desfez por estar vazia', async () => {
  const { rodada: aberta } = uma.comecaRodada('peito');
  outra.volta();
  outra.desfazRodadaVazia(aberta.id);
  uma.anotaExercicio({ wid: 'peito', eid: 'supino', sid: aberta.id, load: 50, loads: [50], reps: [8] });
  outra.volta();
  const { caderno } = await abreDeNovo();
  assert.ok(caderno.sessions.some(({ id }) => id === aberta.id));
  assert.equal(banco.linhas('exercise_logs', EMAIL).length, 2);
});

test('treino novo sem nome não é descartado se a outra aba já escreveu nele', async () => {
  const { id } = uma.criaTreino();
  outra.volta();
  outra.daNomeAoTreino(id, 'Costas');
  assert.equal(uma.descartaSeVazio(id), false);
  assert.deepEqual(noAparelho(), ['Peito', 'Pernas', 'Costas']);
});

test('na dúvida não apaga na conta: treino que falta no caderno sem ninguém ter apagado volta para o aparelho', async () => {
  const { workouts, ...resto } = leObjeto(CADERNO);
  uma.fecha();
  outra.fecha();
  guarda(CADERNO, { ...resto, workouts: workouts.slice(1) }); // uma aba da versão anterior guardou por cima
  const nova = await abreAba(ANA);
  await nova.troca.sobe();
  assert.deepEqual(naConta('workouts'), ['Peito', 'Pernas']);
  await nova.troca.busca();
  assert.deepEqual([nova.nomes(), nova.caderno.workouts[0].exercises.length], [['Peito', 'Pernas'], 2]);
});

test('o que uma aba sobe enquanto a outra busca não some do aparelho', async () => {
  let fez = false;
  banco.antesDe = async ({ tabela, acao }) => {
    if (fez || tabela !== 'exercise_logs' || acao !== 'le') return;
    fez = true;
    cria(outra, 'Costas');
    await outra.troca.sobe();
  };
  await uma.troca.busca();
  assert.ok(fez);
  assert.deepEqual([uma.nomes(), noAparelho(), naConta('workouts')], [['Peito', 'Pernas', 'Costas'], ['Peito', 'Pernas', 'Costas'], ['Costas', 'Peito', 'Pernas']]);
});

test('o treino que volta enquanto a outra aba apaga na conta acaba inteiro nela', async () => {
  uma.apagaTreino('peito');
  let fez = false;
  banco.antesDe = ({ tabela, acao }) => {
    if (fez || tabela !== 'exercises' || acao !== 'apaga') return;
    fez = true;
    outra.daNomeAoTreino('peito', 'Peito novo');
  };
  await uma.troca.sobe();
  await outra.troca.sobe();
  assert.ok(fez);
  assert.deepEqual([naConta('workouts'), naConta('exercises')], [['Peito novo', 'Pernas'], ['Crucifixo', 'Leg press', 'Supino']]);
});

test('6: a aba que vai sair conta e sobe o que a outra criou', async () => {
  assert.equal(uma.troca.faltando(), 0);
  banco.semInternet = true;
  cria(outra, 'Costas');
  assert.ok(uma.troca.faltando() > 0);
  banco.semInternet = false;
  await uma.troca.sobe();
  assert.deepEqual([naConta('workouts'), uma.troca.faltando(), outra.troca.faltando()], [['Costas', 'Peito', 'Pernas'], 0, 0]);
});

test('quem ainda não pode mostrar o caderno novo recebe depois, sem perder nada', async () => {
  cria(outra, 'Costas');
  assert.equal((await uma.troca.busca(() => true)).mudou, false);
  assert.deepEqual([uma.nomes(), noAparelho()], [['Peito', 'Pernas'], ['Peito', 'Pernas', 'Costas']]);
  uma.daNomeAoTreino('peito', 'Peito novo');
  uma.volta();
  assert.deepEqual(uma.nomes(), ['Peito novo', 'Pernas', 'Costas']);
});

test('a versão de antes continua lendo o caderno: os mesmos nomes, e um campo a mais só quando algo foi apagado', () => {
  uma.mudaAjustes({ sound: false });
  assert.deepEqual(Object.keys(leObjeto(CADERNO)), ['workouts', 'logs', 'sessions', 'settings']);
  uma.apagaTreino('peito');
  assert.deepEqual(leObjeto(CADERNO).apagados.sort(), ['crucifixo', 'peito', 'supino']);
});

/** A fila que o navegador faz entre as abas. */
function fazFila() {
  let ultima = Promise.resolve();
  return {
    request(_, { signal }, trabalho) {
      const vez = ultima.then(() => { signal.throwIfAborted(); return trabalho(); });
      ultima = vez.catch(() => {});
      return Promise.race([vez, new Promise((__, desiste) => { signal.onabort = () => desiste(signal.reason); })]);
    },
  };
}

test('as abas falam com a conta uma de cada vez, e a que está presa não segura a outra para sempre', async () => {
  define('navigator', { onLine: true, locks: fazFila() });
  banco.pedidos.length = 0;
  uma.daNomeAoTreino('peito', 'Da primeira');
  outra.daNomeAoTreino('peito', 'Da segunda');
  await Promise.all([uma.troca.sobe(), outra.troca.sobe()]);
  assert.equal(banco.pedidos.filter(({ acao }) => acao === 'grava').length, 1, 'a segunda viu que já não faltava nada');
  assert.deepEqual(naConta('workouts'), ['Da segunda', 'Pernas']);
  banco.antesDe = () => new Promise(() => {});
  uma.troca.busca();
  for (let i = 0; i < 20; i++) await null;
  banco.antesDe = () => {};
  outra.daNomeAoTreino('peito', 'Terceiro nome');
  const subida = outra.troca.sobe(60e3);
  for (let i = 0; i < 20; i++) await null;
  mock.timers.tick(1000);
  await subida;
  assert.deepEqual(naConta('workouts'), ['Pernas', 'Terceiro nome']);
});
