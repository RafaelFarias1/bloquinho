// O fim dos passos 2 e 3 de "Como testar": a outra coisa além da lista e no lugar dela, e o dia completo.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { abreApp } from '../apoio/pagina.js';

let pagina;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const guardada = (id) => JSON.parse(pagina.aparelho.getItem('bloquinho:u:demo-comida-dieta:comida')).comidas['2026-10-24'][id];
const comidos = (id) => guardada(id).lista.filter(({ comi }) => comi).map(({ nome }) => nome);

before(async () => {
  pagina = await abreApp({ busca: '?demo=comida-dieta' });
  await pagina.toca('abre-comida');
});

test('passo 2: "Além dele" deixa os marcados e a outra coisa', async () => {
  await pagina.toca('abre-refeicao', { v: 'lanche' });
  await pagina.toca('marca-alimento', { i: 3 });
  await pagina.toca('comi-outra-coisa');
  assert.match(pagina.html, /data-v="1" role="radio" aria-checked="true"/, 'como no desenho, começa no lugar dele');
  await pagina.escreve('outra-comida', '  <b>Bolo</b>, 1 fatia ');
  await pagina.toca('onde-foi-outra', { v: 0 });
  assert.match(pagina.html, /id="outra-comida"[^>]*value="  &lt;b&gt;Bolo/, 'trocar a escolha não apaga o que ela escreveu');
  await pagina.toca('anota-outra-coisa');
  mostra('Acontece! Tá anotado.', 'Lanche Comi 3 de 4, mais <b>Bolo</b>, 1 fatia');
  assert.doesNotMatch(pagina.html, /<b>Bolo/, 'o que ela escreveu nunca vira código');
  assert.deepEqual([comidos('lanche'), guardada('lanche').outra], [['Iogurte', 'Aveia', 'Maçã'], '<b>Bolo</b>, 1 fatia']);
});

test('ao abrir de novo aparecem os marcados e a outra coisa, e dá para trocar ou tirar', async () => {
  await pagina.tocaComCalma('abre-refeicao', { v: 'lanche' });
  mostra('Outra coisa: <b>Bolo</b>, 1 fatia Anotar Deixar sem anotar');
  await pagina.toca('comi-outra-coisa');
  await pagina.toca('onde-foi-outra', { v: 1 });
  await pagina.toca('anota-outra-coisa');
  assert.deepEqual([comidos('lanche'), guardada('lanche').outra], [[], '<b>Bolo</b>, 1 fatia']);
  mostra('Lanche <b>Bolo</b>, 1 fatia Janta');
  await pagina.tocaComCalma('abre-refeicao', { v: 'lanche' });
  await pagina.toca('comi-outra-coisa');
  await pagina.toca('tira-outra-coisa');
  await pagina.toca('marca-alimento', { i: 0 });
  await pagina.toca('anota-refeicao');
  mostra('Anotado! Falta a janta.', 'Lanche Comi 1 de 4');
  assert.equal(guardada('lanche').outra, '');
});

test('a dieta muda sem mexer no que já foi anotado, e vale na hora para o que falta', async () => {
  const antes = guardada('cafe');
  await pagina.tocaComCalma('abre-dieta');
  mostra('Voltar Sua dieta Café Almoço Lanche Janta Seu café O que você come todo dia', 'Ovo mexido 2 unidades', 'Pôr ou colar alimentos Guardar dieta Parar de seguir');
  await pagina.tocaComCalma('tira-alimento', { i: 0 });
  await pagina.toca('refeicao-da-dieta', { v: 'janta' });
  mostra('Sua janta');
  for (let i = 0; i < 4; i++) await pagina.toca('tira-alimento', { i: 0 });
  mostra('Nada aqui ainda');
  await pagina.toca('guarda-dieta');
  assert.deepEqual(guardada('cafe'), antes);
  mostra('Café Comi tudo');
  await pagina.tocaComCalma('abre-refeicao', { v: 'janta' });
  mostra('Como foi a janta?', 'Não comi No prato teve', 'Mudar a dieta Anotar');
});

test('passo 3: refeição vazia na dieta é anotada pelo jeito sem dieta e conta no dia', async () => {
  await pagina.toca('como-foi', { v: 'nada' });
  await pagina.toca('anota-refeicao');
  mostra('4 de 4 Ontem Anotado! As 4 estão aqui.');
  await pagina.tocaComCalma('volta-para-hoje');
  mostra('Comida 4 de 4');
});
