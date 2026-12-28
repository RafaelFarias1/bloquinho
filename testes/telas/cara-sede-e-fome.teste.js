// Os passos 2 e 3 de "Como testar": beber até a sede passar, comer e ver o Kilo forte.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { abreApp } from '../apoio/pagina.js';

let pagina;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const pose = () => pagina.html.match(/class="kilo kilo--(?:mal kilo--)?((?!cabeca)[\w-]+)"/)[1];

before(async () => { pagina = await abreApp({ busca: '?demo=cara-sede-fome' }); });

test('a tela da água usa a mesma regra: com sede aqui, com sede lá', async () => {
  await pagina.toca('abre-agua');
  mostra('Tô seco! Me ajuda?', '2 de 8 copos');
  assert.equal(pose(), 'sede');
  await pagina.toca('volta-para-hoje');
});

test('passo 2: cada "Bebi!" anota um copo e baixa o número, sem esperar entre um e outro', async () => {
  mostra('Tô seco e com fome… Hora da água Faltam 2 copos para matar a sede. Bebi! Água 2 de 8');
  await pagina.toca('bebi');
  mostra('Tô seco e com fome… Hora da água Falta 1 copo para matar a sede. Bebi! Água 3 de 8');
});

test('passo 2: no zero a cara melhora na hora, e o botão vira "Comi!"', async () => {
  await pagina.toca('bebi');
  mostra('Minha barriga tá roncando! Hora do lanche Comi! Água 4 de 8');
  assert.equal(pose(), 'com-fome');
  assert.equal(pagina.tem('bebi'), false);
  await pagina.toca('comi');
  mostra('Hora do lanche', 'Água 4 de 8');
});

test('na tela da água, a sede também passou', async () => {
  await pagina.tocaComCalma('abre-agua');
  mostra('Tá subindo! Falta pouco.');
  assert.equal(pose(), 'boia');
  await pagina.toca('volta-para-hoje');
});

test('passo 3: "Comi!" abre a comida já no lanche, e a pessoa pode trocar', async () => {
  await pagina.toca('comi');
  mostra('Comida de hoje', 'Como foi o lanche?');
  await pagina.tocaComCalma('escolhe-refeicao', { v: 'almoco' });
  mostra('Como foi o almoço?');
  await pagina.toca('escolhe-refeicao', { v: 'lanche' });
});

test('"Não comi" passa o cartão para a refeição seguinte', async () => {
  await pagina.toca('como-foi', { v: 'nada' });
  await pagina.toca('anota-refeicao');
  await pagina.tocaComCalma('volta-para-hoje');
  mostra('Minha barriga tá roncando! Hora da janta Comi!');
});

test('passo 3: com a refeição anotada, o Kilo fica forte e chama para o treino', async () => {
  await pagina.toca('comi');
  mostra('Como foi a janta?');
  await pagina.tocaComCalma('como-foi', { v: 'besteira' });
  await pagina.toca('anota-refeicao');
  await pagina.tocaComCalma('volta-para-hoje');
  mostra('Hoje é dia de peito e ombro. Bora? Peito e ombro Treino A, 5 exercícios Bora!');
  assert.equal(pose(), 'exibe');
});
