// O passo 2 de "Como testar", na demonstração da tela Dormindo.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { noutroApp } from '../apoio/outro-app.js';
import { abreApp } from '../apoio/pagina.js';

let pagina;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const marcados = () => [...pagina.html.matchAll(/data-a="(?:como-acordei|marca-como-acordou)" data-v="(\w+)" aria-pressed="true"/g)].map(([, valor]) => valor);

before(async () => { pagina = await abreApp({ busca: '?demo=sono-dormindo' }); });

test('passo 2: "Ainda não vou dormir" volta para a tela Sono, sem nada anotado', () => {
  const [dormindo, sono, hoje] = noutroApp('?demo=sono-dormindo', '6, 30', [['nao-vou-dormir', {}], ['volta-para-hoje', {}]]);
  assert.match(dormindo, /^ ?Acordar às 7:15 Eu não desperto\. Ponha o alarme do celular\. .*Pode apagar a tela\. Eu conto o tempo\. Acordei! Ainda não vou dormir ?$/, 'sem abas nem outros botões');
  assert.match(sono, /Agora são 6:30 Pouquinho… deita já! .*Vou dormir .*Últimos 7 dias Ontem/, 'a noite desfeita não aparece hoje');
  assert.match(hoje, /Hora de deitar .*Sono 0 h/);
});

test('passo 2: "Acordei!" fecha a conta e pergunta como acordou, sem nada marcado', async () => {
  assert.match(pagina.html, /kilo--na-cama/);
  await pagina.toca('acordei');
  mostra('Hoje Sábado, 19:30', '7 h 20 de sono Como você acordou? Novo Normal Moído Bom dia!');
  assert.deepEqual(marcados(), []);
});

test('passo 2: "Bom dia!" sem escolher deixa a noite na lista, só com as horas', async () => {
  await pagina.tocaComCalma('volta-para-hoje');
  mostra('Sono 7 h 20');
  assert.doesNotMatch(pagina.texto, /Hora de deitar/, 'a hora de deitar não volta naquela noite');
  await pagina.toca('abre-sono');
  mostra('Últimos 7 dias Hoje 7 h 20 12:10 às 19:30 7 h 20 Ontem 7 h 20 23:20 às 6:40 7 h 20, Normal');
});

test('como acordou pode ser dito depois, na lista, e tirado também', async () => {
  const [, id] = pagina.html.match(/data-a="corrige-sono" data-s="(\w+)"/);
  await pagina.toca('corrige-sono', { s: id });
  assert.deepEqual(marcados(), []);
  await pagina.toca('marca-como-acordou', { v: 'moido' });
  assert.deepEqual(marcados(), ['moido']);
  await pagina.toca('anota-sono');
  mostra('12:10 às 19:30 7 h 20, Moído');
  await pagina.toca('corrige-sono', { s: id });
  await pagina.toca('marca-como-acordou', { v: 'moido' });
  await pagina.toca('anota-sono');
  mostra('12:10 às 19:30 7 h 20 Ontem');
});

/** Outra aba guarda, e o navegador avisa esta. */
async function guardaNaOutra(muda) {
  const nome = 'bloquinho:u:demo-sono-dormindo:sono', guardado = JSON.parse(pagina.aparelho.getItem(nome));
  muda(guardado.sonos);
  pagina.aparelho.setItem(nome, JSON.stringify(guardado));
  pagina.avisa('storage', { key: nome });
  await pagina.passa(1);
}
const aberta = () => ({ dia: '2026-10-24', deitou: Date.now() - 3600e3, ate: Date.now() + 3600e3, meta: 420, quando: 1, como: null, respondeu: 0 });

test('marcada em dois aparelhos sem internet, a noite acaba de uma vez: ficam as duas na lista, e o tempo conta uma vez só', async () => {
  await pagina.passa(2 * 3600e3);
  await guardaNaOutra((sonos) => Object.assign(sonos, { deLa: aberta(), daqui: { ...aberta(), deitou: Date.now() - 1800e3 } }));
  mostra('Acordei! Ainda não vou dormir');
  await pagina.toca('acordei');
  mostra('1 h de sono');
  await pagina.tocaComCalma('volta-para-hoje');
  mostra('Sono 8 h 20');
  await pagina.toca('abre-sono');
  assert.ok(pagina.tem('corrige-sono', { s: 'deLa' }) && pagina.tem('corrige-sono', { s: 'daqui' }));
});

test('o sono apagado em outra aba com a folha dele aberta não volta', async () => {
  await pagina.toca('corrige-sono', { s: 'deLa' });
  document.activeElement = { matches: () => true };
  await guardaNaOutra((sonos) => { sonos.deLa = { dia: '2026-10-24', apagado: true }; });
  document.activeElement = null;
  await pagina.toca('anota-sono');
  assert.equal(pagina.tem('anota-sono'), false, 'a folha fechou');
  assert.equal(pagina.tem('corrige-sono', { s: 'deLa' }), false);
  mostra('Hoje 7 h 50');
});

test('com a noite de ontem ainda aberta, a de hoje se desfaz ou acaba sozinha, e a de ontem espera a pergunta', async () => {
  const guardados = () => JSON.parse(pagina.aparelho.getItem('bloquinho:u:demo-sono-dormindo:sono')).sonos;
  const deOntem = { ...aberta(), dia: '2026-10-23', deitou: Date.now() - 23 * 3600e3, ate: Date.now() - 15 * 3600e3 };
  await guardaNaOutra((sonos) => Object.assign(sonos, { deOntem, deHoje: aberta(), deHojeNoOutro: aberta() }));
  mostra('Acordei! Ainda não vou dormir');
  await pagina.toca('nao-vou-dormir');
  const desfeitos = guardados();
  assert.deepEqual([desfeitos.deHoje.apagado, desfeitos.deHojeNoOutro.apagado, desfeitos.deOntem], [true, true, deOntem]);
  mostra('A que horas você acordou?');
  await guardaNaOutra((sonos) => Object.assign(sonos, { deNovo: aberta() }));
  await pagina.toca('acordei');
  mostra('1 h de sono');
  assert.ok(guardados().deNovo.acordou);
  assert.deepEqual(guardados().deOntem, deOntem);
});
