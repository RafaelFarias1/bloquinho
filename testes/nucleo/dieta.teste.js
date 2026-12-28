import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dietaComListas, listasDaDieta, mudouNaLista, respondeuDaDieta, segueDieta, semADieta, separaAlimentos, soADieta, temAlimento } from '../../app/nucleo/dieta.js';

const arroz = { nome: 'Arroz', quanto: '4 colheres' }, ovo = { nome: 'Ovo', quanto: '' };

test('cada linha é um alimento, e o que vem depois da primeira vírgula é a quantidade', () => {
  assert.deepEqual(separaAlimentos('Arroz, 4 colheres\r\n\n  Ovo  \n   \nCafé, sem açúcar, sem leite\n, 3 ovos\n,'), [
    arroz, ovo, { nome: 'Café', quanto: 'sem açúcar, sem leite' }, { nome: '3 ovos', quanto: '' },
  ]);
  assert.deepEqual(separaAlimentos(' \n\n'), []);
});

test('sem resposta a pergunta aparece, e só segue quem disse que sim', () => {
  const casos = [{}, { segueDieta: { valor: false, quando: 1 } }, { segueDieta: { valor: true, quando: 1 } }].map((settings) => ({ settings }));
  assert.deepEqual(casos.map(respondeuDaDieta), [false, true, true]);
  assert.deepEqual(casos.map(segueDieta), [false, false, true]);
});

test('as listas vêm inteiras também para quem parou de seguir', () => {
  const listas = listasDaDieta({ settings: { segueDieta: { valor: false, quando: 2 }, dieta: { almoco: { alimentos: [arroz], quando: 1 } } } });
  assert.deepEqual(listas, { cafe: [], almoco: [arroz], lanche: [], janta: [] });
  assert.equal(temAlimento(listas), true);
  assert.equal(temAlimento(listasDaDieta({ settings: {} })), false);
});

test('guardar só dá hora nova ao que mudou, para não desfazer o que outro aparelho mudou no resto', () => {
  const settings = { dieta: { cafe: { alimentos: [ovo], quando: 50 }, almoco: { alimentos: [arroz], quando: 900 } } }, antes = listasDaDieta({ settings });
  assert.deepEqual(mudouNaLista({ ...antes, cafe: [{ quanto: '', nome: 'Ovo' }] }, antes), [], 'a ordem dos campos não é mudança');
  const nova = dietaComListas({ settings }, { ...antes, almoco: [arroz, ovo], janta: [ovo] }, antes, 100);
  assert.equal(nova.cafe, settings.dieta.cafe);
  assert.deepEqual([nova.almoco.quando, nova.janta], [901, { alimentos: [ovo], quando: 100 }]);
  assert.equal('lanche' in nova, false);
});

test('ao sair da conta, a dieta se separa dos outros ajustes', () => {
  const ajustes = { theme: 'dark', seeded: true, dieta: { cafe: {} }, segueDieta: { valor: true, quando: 1 } };
  assert.deepEqual([soADieta(ajustes), semADieta(ajustes)], [{ dieta: { cafe: {} }, segueDieta: { valor: true, quando: 1 } }, { theme: 'dark' }]);
});
