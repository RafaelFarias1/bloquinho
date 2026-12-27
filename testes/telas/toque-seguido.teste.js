// O segundo toque seguido em Anotar não faz nada, no próximo exercício e no fim do treino.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { abreApp } from '../apoio/pagina.js';

const NO_PROXIMO = ['falhei', 'so-anotar', 'terminou', 'abre-carga', 'abre-mais', 'sai-da-serie'];
let pagina;

before(async () => {
  pagina = await abreApp({ busca: '?demo=novo' });
  await pagina.toca('abre-treino', { w: 'wB' });
  await pagina.toca('comeca-treino');
});

test('no meio do treino, o segundo toque não mexe no próximo exercício', async () => {
  await pagina.toca('so-anotar');
  await pagina.tocaComCalma('anota-exercicio');
  const aberto = pagina.html;
  assert.match(pagina.texto, /2 de 4 .*Terminei! Falhei antes Só anotar/);
  for (const acao of NO_PROXIMO) await pagina.toca(acao);
  assert.equal(pagina.html, aberto);
});

test('a espera é de 0,4 segundo, e depois o botão responde', async () => {
  await pagina.passa(398 - NO_PROXIMO.length); // cada toque de antes já andou 1 milésimo
  await pagina.toca('falhei');
  assert.doesNotMatch(pagina.texto, /Quantas reps saíram\?/, 'em 0,399 segundo ainda não');
  await pagina.toca('falhei');
  assert.match(pagina.texto, /Quantas reps saíram\?/, 'em 0,4 segundo já responde');
  await pagina.toca('fecha-pergunta');
});

test('no último exercício, o segundo toque deixa o resultado aberto', async () => {
  for (let i = 0; i < 2; i++) {
    await pagina.tocaComCalma('so-anotar');
    await pagina.tocaComCalma('anota-exercicio');
  }
  await pagina.tocaComCalma('so-anotar');
  assert.match(pagina.texto, /Anotar e ver o resultado/);
  await pagina.tocaComCalma('anota-exercicio');
  const resultado = pagina.html;
  assert.match(pagina.texto, /Ver série por série Fechar o treino/);
  await pagina.toca('abre-series');
  await pagina.toca('fecha-resultado');
  assert.equal(pagina.html, resultado);
  await pagina.tocaComCalma('fecha-resultado');
  assert.match(pagina.texto, /Feito! Agora descansa\./, 'com calma, fecha');
});
