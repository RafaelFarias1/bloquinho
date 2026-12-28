// Abrir sem internet e trocar de versão: o sw.js rodando de verdade, com guardados e internet de mentira.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createContext, runInContext } from 'node:vm';

const CODIGO = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const VERSAO = CODIGO.match(/VERSAO = '(.+)'/)[1];
const SITE = 'https://app.teste', LETRA = 'https://fonts.gstatic.com/barlow.woff2';
const inteiro = (endereco) => new URL(endereco.url || endereco, SITE).href;

class Guardado {
  constructor(internet) {
    Object.assign(this, { internet, itens: new Map() });
  }

  async keys() { return [...this.itens.keys()].map((url) => ({ url })); }
  async put(pedido, resposta) { this.itens.set(inteiro(pedido), resposta); }
  async match(pedido, { ignoreSearch = false } = {}) {
    const endereco = inteiro(pedido);
    return this.itens.get(ignoreSearch ? endereco.split('?')[0] : endereco);
  }

  /** Como no navegador: se um arquivo falha, nenhum fica guardado. */
  async addAll(pedidos) {
    const respostas = await Promise.all(pedidos.map((pedido) => this.internet.busca(pedido)));
    if (respostas.some(({ ok }) => !ok)) throw new TypeError('faltou arquivo');
    pedidos.forEach((pedido, i) => this.itens.set(inteiro(pedido), respostas[i]));
  }
}

/** O celular da pessoa: os guardados ficam, e cada versão do sw.js roda por cima deles. */
function celular() {
  const internet = { ligada: true, versao: 'v1', falta: null };
  internet.busca = async (pedido) => {
    if (!internet.ligada) throw new TypeError('Failed to fetch');
    const url = inteiro(pedido);
    return { ok: !(internet.falta && url.endsWith(internet.falta)), texto: `${internet.versao} ${url}`, clone() { return this; } };
  };
  const guardados = new Map();
  const caches = {
    open: async (nome) => guardados.get(nome) || guardados.set(nome, new Guardado(internet)).get(nome),
    keys: async () => [...guardados.keys()],
    delete: async (nome) => guardados.delete(nome),
  };
  function instalaVersao(versao = VERSAO) {
    const escutas = {}, feito = { trocouNaHora: false };
    const self = { location: { origin: SITE }, addEventListener: (nome, funcao) => { escutas[nome] = funcao; }, skipWaiting: async () => { feito.trocouNaHora = true; } };
    class Request {
      constructor(url, opcoes) { Object.assign(this, { url, ...opcoes }); }
    }
    const lugar = createContext({ self, caches, URL, Request, fetch: internet.busca });
    lugar.importScripts = (arquivo) => runInContext(readFileSync(new URL(`..${arquivo}`, import.meta.url), 'utf8'), lugar);
    runInContext(CODIGO.replace(VERSAO, versao), lugar);
    const espera = async (nome) => {
      let trabalho;
      escutas[nome]({ waitUntil: (promessa) => { trabalho = promessa; } });
      await trabalho;
    };
    return Object.assign(feito, {
      instala: () => espera('install'),
      entra: () => espera('activate'),
      async pede(url, mode = 'cors', method = 'GET') {
        let resposta = null;
        escutas.fetch({ request: { url: inteiro(url), mode, method }, respondWith: (promessa) => { resposta = promessa; }, waitUntil() {} });
        return resposta && (await resposta).texto;
      },
    });
  }
  return { internet, caches, instalaVersao };
}

async function comApp() {
  const meu = celular(), app = meu.instalaVersao();
  await app.instala();
  await app.entra();
  return { ...meu, app };
}

test('sem internet o app abre inteiro, também na demonstração', async () => {
  const { internet, app } = await comApp();
  internet.ligada = false;
  for (const endereco of ['/', '/?demo', '/index.html']) assert.equal(await app.pede(endereco, 'navigate'), `v1 ${SITE}/`);
  const arquivos = [...CODIGO.match(/ARQUIVOS = \[([\s\S]*?)\]/)[1].matchAll(/'([^']+)'/g)].map(([, arquivo]) => arquivo);
  assert.ok(arquivos.includes('/app/inicio.js'));
  for (const arquivo of arquivos) assert.equal(await app.pede(arquivo), `v1 ${SITE}${arquivo}`);
});

test('com versão nova no ar, o app aberto continua inteiro na de antes', async () => {
  const { internet, instalaVersao, app } = await comApp();
  internet.versao = 'v2';
  const nova = instalaVersao('kilo-nova');
  await nova.instala();
  assert.equal(nova.trocouNaHora, false, 'a nova espera o app fechar');
  assert.equal(await app.pede('/', 'navigate'), `v1 ${SITE}/`);
  assert.equal(await app.pede('/app/inicio.js'), `v1 ${SITE}/app/inicio.js`);
});

test('na abertura seguinte entra a nova inteira, e a velha sai do aparelho', async () => {
  const { internet, caches, instalaVersao } = await comApp();
  internet.versao = 'v2';
  const nova = instalaVersao('kilo-nova');
  await nova.instala();
  await nova.entra();
  internet.ligada = false;
  assert.equal(await nova.pede('/', 'navigate'), `v2 ${SITE}/`);
  assert.equal(await nova.pede('/app/inicio.js'), `v2 ${SITE}/app/inicio.js`);
  assert.equal((await caches.keys()).includes(VERSAO), false);
});

test('se faltar um arquivo, a versão nova não vale', async () => {
  const { internet, instalaVersao, app } = await comApp();
  Object.assign(internet, { versao: 'v2', falta: '/app/inicio.js' });
  await assert.rejects(instalaVersao('kilo-nova').instala());
  assert.equal(await app.pede('/app/inicio.js'), `v1 ${SITE}/app/inicio.js`);
});

test('quem vem do app antigo troca na hora e não perde as letras baixadas', async () => {
  const { internet, caches, instalaVersao } = celular();
  const antigo = await caches.open('bloquinho-v23');
  await antigo.put(LETRA, { texto: 'letra' });
  await antigo.put('/js/app.js?v=23', { texto: 'app antigo' });
  const app = instalaVersao();
  await app.instala();
  assert.equal(app.trocouNaHora, true);
  await app.entra();
  assert.deepEqual((await caches.keys()).sort(), [VERSAO, 'kilo-letras'].sort());
  internet.ligada = false;
  assert.equal(await app.pede(LETRA), 'letra');
});

test('letra nova fica guardada para abrir sem internet, e continua depois da troca de versão', async () => {
  const { internet, instalaVersao, app } = await comApp();
  assert.equal(await app.pede(LETRA), `v1 ${LETRA}`);
  const nova = instalaVersao('kilo-nova');
  await nova.instala();
  await nova.entra();
  internet.ligada = false;
  assert.equal(await nova.pede(LETRA), `v1 ${LETRA}`);
});

test('a conta e o que se envia não passam pelo que está guardado', async () => {
  const { app } = await comApp();
  assert.equal(await app.pede('https://conta.supabase.co/rest/v1/workouts'), null);
  assert.equal(await app.pede('/', 'cors', 'POST'), null);
});

test('o app não recarrega a página sozinho em lugar nenhum', () => {
  const inicio = readFileSync(new URL('../app/inicio.js', import.meta.url), 'utf8');
  assert.doesNotMatch(CODIGO + inicio, /\.reload\(|clients\.claim|controllerchange|\.navigate\(/);
});
