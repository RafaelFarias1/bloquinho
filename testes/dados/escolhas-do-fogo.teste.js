// A meta e o deload escolhidos em dois aparelhos ou em duas abas: nenhuma escolha se perde. Nenhuma conta de verdade entra aqui.
import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';
import { juntaAjustes } from '../../app/dados/juncao.js';
import { juntaAbas } from '../../app/dados/juncao-das-abas.js';
import { Nuvem } from '../../app/dados/nuvem.js';
import { Troca } from '../../app/dados/troca.js';
import { caderno } from '../apoio/caderno.js';
import { criaAparelho, define } from '../apoio/pagina.js';
import { criaBanco, criaSupabaseFalso } from '../apoio/supabase-falso.js';

mock.timers.enable({ apis: ['setTimeout'] });
globalThis.location = { hash: '', origin: 'https://app.teste', pathname: '/', search: '' };
define('navigator', { onLine: true });
let banco, celular, tablet;

function aparelho() {
  const memoria = criaAparelho(), meu = caderno({ workouts: [] });
  globalThis.supabase = criaSupabaseFalso(banco);
  const troca = new Troca(new Nuvem()), usa = (funcao) => () => {
    globalThis.localStorage = memoria;
    return funcao();
  };
  usa(() => troca.comeca('pessoa-1', meu, () => {}))();
  return { meu, troca, busca: usa(() => troca.busca()), sobe: usa(() => troca.sobe()), muda: (ajustes) => Object.assign(meu.settings, ajustes) };
}
const naConta = () => banco.perfis[0].settings;

beforeEach(async () => {
  banco = criaBanco();
  banco.criaConta('ana@teste.app', 'segredo');
  [celular, tablet] = [aparelho(), aparelho()];
  await celular.busca();
  await tablet.busca();
});

test('a meta mudada sem internet não apaga o deload aceito no outro aparelho', async () => {
  celular.muda({ metas: { '2026-10-25': 4 } });
  tablet.muda({ deloads: { '2026-10-25': 'aceitou' }, theme: 'dark' });
  await tablet.sobe();
  await celular.busca();
  for (const ajustes of [celular.meu.settings, naConta()]) {
    assert.deepEqual([ajustes.metas, ajustes.deloads, ajustes.theme], [{ '2026-10-25': 4 }, { '2026-10-25': 'aceitou' }, 'dark']);
  }
  await tablet.busca();
  assert.deepEqual(tablet.meu.settings, celular.meu.settings);
});

test('quem só sobe, sem buscar antes, também não desfaz o que o outro escolheu', async () => {
  celular.muda({ metas: { '2026-10-18': 2 } });
  await celular.sobe();
  await tablet.busca();
  celular.muda({ metas: { '2026-10-18': 5 } });
  await celular.sobe();
  tablet.muda({ deloads: { '2026-10-25': 'aceitou' } });
  await tablet.sobe();
  assert.deepEqual([naConta().metas, naConta().deloads], [{ '2026-10-18': 5 }, { '2026-10-25': 'aceitou' }]);
  assert.deepEqual(tablet.meu.settings.metas, { '2026-10-18': 5 });
  assert.equal(tablet.troca.faltando(), 0);
});

test('metas de semanas diferentes ficam as duas, e na mesma semana vale a mudada aqui', () => {
  const antes = { metas: { a: 2 } }, copia = JSON.stringify(antes);
  assert.deepEqual(juntaAjustes({ metas: { a: 2, b: 4 } }, { metas: { a: 3, c: 5 } }, copia), { metas: { a: 3, b: 4, c: 5 } });
  assert.deepEqual(juntaAjustes({ metas: { a: 6 } }, { metas: { a: 3 } }, copia), { metas: { a: 6 } });
});

test('duas abas juntam as escolhas do mesmo jeito', () => {
  const com = (settings) => ({ ...caderno({ workouts: [], settings }), apagados: [] });
  const { settings } = juntaAbas(com({ metas: { a: 2, b: 4 }, theme: 'auto' }), com({ metas: { a: 2 }, theme: 'auto' }), com({ metas: { a: 3 }, theme: 'dark' }));
  assert.deepEqual(settings, { metas: { a: 3, b: 4 }, theme: 'dark' });
});
