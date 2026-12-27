// O recado "Anotado" fica em cima do Kilo, sem tapar o nome nem os botões, e sai quando outra tela ou janela abre.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { abreApp } from '../apoio/pagina.js';
import { CELULARES, DEPOIS_DO_BALAO, RABINHO, VAO, alturaDoBalao, alturaDoTexto, comecoDaTela, estilo, px, sobras } from '../apoio/medidas.js';

const SERIE = 'telas/serie/tela.css', TELA = 'pecas/tela.css', AVISO = 'pecas/aviso.css', RECADO = '.toast';
const PEQUENO = { altura: 568, topo: 20, pe: 0 };
/** O recado mais comprido, "bola pra frente", ocupa duas linhas. */
const ALTURA_DO_RECADO = sobras(AVISO, RECADO).cima * 2 + alturaDoTexto(AVISO, RECADO, 2);
let pagina;

/** Onde ficam o nome, o balão e o Kilo do exercício aberto. A ordem deles na página é conferida em outro teste. */
function medidas(celular, { nome, balao = 0 }) {
  const fimDoNome = comecoDaTela(celular) + parseFloat(estilo(TELA, '.topo', 'min-height')) + VAO + alturaDoTexto(SERIE, '.exercicio-da-vez', nome);
  const fimDoBalao = balao && fimDoNome + VAO + alturaDoBalao(balao), pose = balao ? '.tela--serie>.kilo' : '.tela--serie>.kilo--treina';
  const kilo = balao ? fimDoBalao + DEPOIS_DO_BALAO + VAO : fimDoNome + VAO + parseFloat(estilo(SERIE, pose, 'margin-block'));
  const alto = px(estilo('pecas/kilo/kilo.css', '.kilo', 'height'), celular, { alto: estilo(SERIE, pose, '--alto') });
  return { livre: balao ? fimDoBalao + RABINHO : fimDoNome, kilo, fimDoKilo: kilo + alto };
}

/** O topo do recado na página: o que o app mediu ou, sem medir, o do estilo. */
function topoDoRecado(celular) {
  const { style, classList } = pagina.camadas.toast;
  if (!style.top) return px(estilo(AVISO, RECADO, 'top'), celular);
  assert.ok(classList.contains('toast--sobre'));
  assert.equal(estilo(AVISO, '.toast--sobre', 'position'), 'absolute', 'rola junto com a tela');
  return parseFloat(style.top);
}

async function anota() {
  await pagina.tocaComCalma('so-anotar');
  await pagina.tocaComCalma('anota-exercicio');
  assert.match(pagina.aviso, /^Anotado/);
  assert.equal(pagina.mostraOAviso, true);
}

/** Anota e confere que o recado cabe em cima do Kilo, abaixo do que vem antes dele. */
async function confere(nome, celular, tela) {
  const { livre, kilo, fimDoKilo } = medidas(celular, tela);
  pagina.topos['#app .kilo'] = () => kilo;
  await anota();
  const topo = topoDoRecado(celular);
  assert.ok(topo >= livre, `${nome}: o recado começa em ${topo}, e o nome ou o balão vai até ${livre}`);
  assert.ok(topo >= kilo && topo + ALTURA_DO_RECADO <= fimDoKilo, `${nome}: o recado sai do Kilo, que vai de ${kilo} a ${fimDoKilo}`);
}

async function abreTreino(w) {
  if (pagina.tem('sai-da-serie')) await pagina.tocaComCalma('sai-da-serie');
  if (pagina.tem('volta-para-hoje')) await pagina.toca('volta-para-hoje');
  await pagina.toca('abre-treino', { w });
  await pagina.toca('comeca-treino');
}

before(async () => { pagina = await abreApp({ busca: '?demo=novo' }); });

test('na série, o recado fica abaixo do nome e em cima do Kilo', async () => {
  await abreTreino('wA');
  const [comum, iphone] = Object.entries(CELULARES);
  await confere(comum[0], comum[1], { nome: 1 });
  assert.match(pagina.html, /class="exercicio-da-vez[^>]*>[^<]*<\/h1><svg class="kilo kilo--treina"/);
  await confere(iphone[0], iphone[1], { nome: 2 });
  await confere('celular pequeno, com nome comprido', PEQUENO, { nome: 3 });
});

test('com balão de fala, o recado fica abaixo dele', async () => {
  await confere('preparo do cardio', CELULARES['celular de 390 por 844'], { nome: 1, balao: 3 });
  assert.match(pagina.html, /class="exercicio-da-vez[^>]*>Esteira<\/h1>\s*<p class="balao[\s\S]*?<\/p><svg class="kilo kilo--aponta"/);
});

test('sem tocar em nada, o recado some em uns 3 segundos', async () => {
  await abreTreino('wB');
  await anota();
  await pagina.passa(2700);
  assert.equal(pagina.mostraOAviso, true);
  await pagina.passa(200);
  assert.equal(pagina.mostraOAviso, false);
});

test('o recado sai na hora quando outra tela ou janela abre, e o exercício continua anotado', async () => {
  const anotados = () => JSON.parse(pagina.aparelho.getItem('bloquinho:u:demo')).logs.length;
  for (const [treino, acao] of [['wB', 'abre-mais'], ['wB', 'falhei'], ['wC', 'sai-da-serie'], ['wC', 'terminou']]) {
    await abreTreino(treino);
    const antes = anotados();
    await anota();
    await pagina.tocaComCalma(acao);
    assert.equal(pagina.mostraOAviso, false, acao);
    assert.equal(anotados(), antes + 1, acao);
    if (pagina.tem('fecha-pergunta')) await pagina.toca('fecha-pergunta');
  }
});

test('os outros recados ficam no lugar de sempre e não saem com a tela', async () => {
  for (let i = 0; i < 2; i++) await pagina.toca('sai-da-serie'); // no meio da série, sair pede confirmação
  await pagina.toca('historico');
  await pagina.toca('abre-registro');
  await pagina.toca('apaga-registro');
  await pagina.toca('apaga-registro');
  assert.equal(pagina.aviso, 'Registro apagado.');
  assert.deepEqual([pagina.camadas.toast.style.top, pagina.camadas.toast.classList.contains('toast--sobre')], ['', false]);
  await pagina.toca('abre-treino');
  assert.equal(pagina.mostraOAviso, true);
});
