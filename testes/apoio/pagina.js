// Um navegador de mentira, só com o que o app usa, para os testes tocarem nos botões e lerem as telas.
// Cada arquivo de teste abre o app uma vez: o Node roda cada um separado.
import { mock } from 'node:test';

const CAMADAS = ['app', 'tabLayer', 'sheetLayer', 'installLayer', 'toast'];
const TROCAS = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };
const semProtecao = (texto) => texto.replace(/&(amp|lt|gt|quot|#39);/g, (letra) => TROCAS[letra]);
/** Põe um valor no lugar do que o navegador daria. */
export const define = (nome, value) => Object.defineProperty(globalThis, nome, { value, configurable: true, writable: true });

export function criaAparelho(guardado = {}) {
  const dados = new Map(Object.entries(guardado));
  return {
    dados,
    getItem: (nome) => dados.get(nome) ?? null,
    setItem: (nome, valor) => dados.set(nome, String(valor)),
    removeItem: (nome) => dados.delete(nome),
  };
}

/** Um elemento de verdade só no que o app pergunta a ele. */
class Elemento {
  constructor(atributos = {}, acha = () => null) {
    Object.assign(this, { atributos, acha, value: atributos.value ?? '', textContent: '', style: {}, isConnected: false });
    this.dataset = Object.fromEntries(Object.entries(atributos).filter(([nome]) => nome.startsWith('data-')).map(([nome, valor]) => [nome.slice(5), valor]));
    const classes = new Set();
    this.classList = {
      add: (nome) => classes.add(nome), remove: (nome) => classes.delete(nome), contains: (nome) => classes.has(nome),
      toggle: (nome, sim = !classes.has(nome)) => (sim ? classes.add(nome) : classes.delete(nome)),
    };
  }

  getAttribute(nome) { return this.atributos[nome] ?? null; }
  setAttribute(nome, valor) { this.atributos[nome] = String(valor); }
  toggleAttribute() {}
  closest(seletor) { return seletor.slice(1, -1) in this.atributos ? this : null; }
  querySelector(seletor) { return this.acha(seletor.slice(1)); }
  matches() { return false; }
  focus() {}
  blur() {}
  select() {}
}

/** As aberturas de etiqueta do HTML, cada uma com os seus atributos. */
const etiquetas = (html) => [...html.matchAll(/<([a-z]\w*)((?:\s+[\w:-]+(?:="[^"]*")?)*)\s*\/?>/gi)].map(([, , texto]) =>
  Object.fromEntries([...texto.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)].map(([, nome, valor = '']) => [nome, semProtecao(valor)])));

class Pagina {
  constructor() {
    this.camadas = Object.fromEntries(CAMADAS.map((id) => [id, this.#camada()]));
    this.escutas = {};
    /** Onde fica na tela o que o app mede: o teste põe aqui, por seletor, quem responde o topo. */
    this.topos = {};
    /** O celular está no escuro. Quem muda no meio do teste é mudaACorDoCelular. */
    this.escuro = false;
    /** As etiquetas da página que pintam a barra do celular. */
    this.barras = ['light', 'dark'].map((cor) => ({ media: `(prefers-color-scheme: ${cor})`, content: '' }));
  }

  /** Como no navegador, os elementos de uma camada são os mesmos até ela ser desenhada de novo. Os antigos saem da página. */
  #camada() {
    const camada = new Elemento(), acha = (id) => this.acha(id);
    let html = '';
    camada.elementos = [];
    return Object.defineProperty(camada, 'innerHTML', {
      get: () => html,
      set(novo) {
        html = String(novo);
        for (const antigo of camada.elementos) antigo.isConnected = false;
        camada.elementos = etiquetas(html).map((atributos) => Object.assign(new Elemento(atributos, acha), { isConnected: true }));
      },
    });
  }

  get #elementos() {
    return Object.values(this.camadas).flatMap(({ elementos }) => elementos);
  }

  get html() {
    return ['app', 'tabLayer', 'sheetLayer', 'installLayer'].map((id) => this.camadas[id].innerHTML).join('\n');
  }

  /** O que a pessoa lê, sem as etiquetas. */
  get texto() {
    return semProtecao(this.html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
  }

  get aviso() {
    return this.camadas.toast.textContent;
  }

  /** O recado ainda está à vista. */
  get mostraOAviso() {
    return this.camadas.toast.classList.contains('show');
  }

  /** Só acha o que o teste disse onde fica. */
  achaMedido(seletor) {
    const topo = this.topos[seletor];
    return topo ? { getBoundingClientRect: () => ({ top: topo() }) } : null;
  }

  acha(id) {
    return this.camadas[id] ?? this.#elementos.find(({ atributos }) => atributos.id === id) ?? null;
  }

  #procura(atributo, nome, dados, lugar) {
    const elemento = this.#elementos.filter(({ atributos }) => atributos[atributo] === nome
      && Object.entries(dados).every(([chave, valor]) => atributos[`data-${chave}`] === String(valor))).at(lugar);
    if (!elemento) throw new Error(`Não tem ${atributo}="${nome}" ${JSON.stringify(dados)} na tela: ${this.texto.slice(0, 300)}`);
    return elemento;
  }

  avisa(evento, dados = {}) {
    for (const escuta of this.escutas[evento] || []) escuta({ preventDefault() {}, ...dados });
  }

  mudaACorDoCelular(escuro) {
    this.escuro = escuro;
    this.avisa('mudou-a-cor');
  }

  tem(acao, dados = {}) {
    return etiquetas(this.html).some((etiqueta) => etiqueta['data-a'] === acao && Object.entries(dados).every(([chave, valor]) => etiqueta[`data-${chave}`] === String(valor)));
  }

  /** Toca no botão e espera o app responder. lugar escolhe entre botões iguais. */
  async toca(acao, dados = {}, lugar = 0) {
    this.avisa('click', { target: this.#procura('data-a', acao, dados, lugar) });
    await this.passa(1);
  }

  /** Os botões grandes não ouvem dois toques seguidos: espera meio segundo e toca. */
  async tocaComCalma(acao, dados = {}) {
    await this.passa(500);
    await this.toca(acao, dados);
  }

  async escreve(campo, valor, lugar = 0) {
    const target = this.#procura('data-in', campo, {}, lugar);
    target.value = valor;
    this.avisa('input', { target });
    this.avisa('change', { target });
    await this.passa(1);
  }

  async envia(formulario) {
    this.avisa('submit', { target: this.#procura('data-f', formulario, {}, 0) });
    await this.passa(1);
  }

  /** O relógio anda, e o que estava esperando acontece. */
  async passa(ms) {
    mock.timers.tick(ms);
    for (let i = 0; i < 20; i++) await new Promise((pronto) => setImmediate(pronto));
  }
}

/** Abre o app. agora é a hora do relógio, e busca é o que vem depois do ? no endereço. */
export async function abreApp({ busca = '', guardado = {}, supabase = null, agora = new Date(2026, 9, 24, 19, 30).getTime() } = {}) {
  mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'], now: agora });
  const pagina = new Pagina(), raiz = new Elemento(), corpo = new Elemento();
  const escuta = (evento, funcao) => (pagina.escutas[evento] ??= []).push(funcao);
  pagina.aparelho = criaAparelho(guardado);
  define('localStorage', pagina.aparelho);
  define('location', { search: busca, hash: '', pathname: '/', origin: 'https://app.teste', host: 'app.teste', protocol: 'http:' });
  define('navigator', { onLine: true, userAgent: 'teste' });
  define('matchMedia', (pergunta) => ({
    matches: pergunta.includes('reduced-motion') || (pergunta.includes('dark') && pagina.escuro),
    addEventListener: (_, funcao) => escuta('mudou-a-cor', funcao),
  }));
  define('supabase', supabase);
  define('window', { addEventListener: escuta, scrollTo() {}, scrollY: 0 });
  define('document', {
    documentElement: raiz, body: corpo, activeElement: null, visibilityState: 'visible', addEventListener: escuta,
    getElementById: (id) => pagina.acha(id), querySelector: (seletor) => pagina.achaMedido(seletor), querySelectorAll: (seletor) => (seletor.includes('theme-color') ? pagina.barras : []),
  });
  await import('../../app/inicio.js');
  await pagina.passa(1);
  return pagina;
}
