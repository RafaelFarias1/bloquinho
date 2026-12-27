// A troca de treinos entre o aparelho e a conta.
// Tudo fica no aparelho e sobe quando dá. O que mudou em outro aparelho desce.
// Se dois aparelhos mexem na mesma coisa, vale o último que subiu.
import { NOMES, apaga, guarda, leObjeto } from './aparelho.js';
import { semInternet } from './erros.js';
import { juntaAjustes, juntaLinhas } from './juncao.js';
import { TABELAS, emLinhas, emTexto, poeNoCaderno } from './linhas.js';

const GRAVA_POR_VEZ = 400, APAGA_POR_VEZ = 200;
const NAO_DEU = { ok: false };

// tenant, rows e settings são os nomes guardados, por isso não mudam
const copiaEmBranco = () => ({ v: 1, tenant: null, rows: { workouts: {}, exercises: {}, sessions: {}, exercise_logs: {} }, settings: null });
function leCopia(conta) {
  const guardada = leObjeto(NOMES.nuvem(conta));
  return guardada?.v === 1 ? guardada : copiaEmBranco();
}

function* emPartes(itens, tamanho) {
  for (let i = 0; i < itens.length; i += tamanho) yield itens.slice(i, i + tamanho);
}

export class Troca {
  #nuvem;
  /** De quem é a troca de agora: { conta, copia, caderno, avisa, relogio, denovo, ultimaBusca }. */
  #quem = null;
  #fila = Promise.resolve();

  constructor(nuvem) {
    this.#nuvem = nuvem;
  }

  /** avisa recebe { situacao, faltando }, com situacao: subindo, ok, semInternet ou erro. */
  comeca(conta, caderno, avisa) {
    this.para();
    this.#quem = { conta, copia: leCopia(conta), caderno, avisa, relogio: null, denovo: null, ultimaBusca: 0 };
  }

  para() {
    clearTimeout(this.#quem?.relogio);
    clearTimeout(this.#quem?.denovo);
    this.#quem = null;
  }

  esquece(conta) {
    apaga(NOMES.nuvem(conta));
  }

  /** Quantas mudanças ainda não subiram. */
  faltando() {
    if (!this.#quem) return 0;
    const { caderno, copia } = this.#quem, linhas = emLinhas(caderno);
    let quantas = emTexto(caderno.settings) === copia.settings ? 0 : 1;
    for (const tabela of TABELAS) quantas += this.#mudadas(linhas, tabela).length + this.#apagadas(linhas, tabela).length;
    return quantas;
  }

  /** Busca o que está na conta, junta com o do aparelho e sobe o resto. Devolve { ok, mudou, contaVazia }. */
  busca() {
    return this.#roda(true);
  }

  /** Sobe daqui a pouco, para juntar várias mudanças numa subida só. */
  agenda(espera = 900) {
    if (!this.#quem) return;
    clearTimeout(this.#quem.relogio);
    this.#quem.relogio = setTimeout(() => this.#roda(false), espera);
  }

  /** Sobe já, mas não faz ninguém esperar mais que isso. */
  sobe(espera = 3000) {
    if (!this.#quem) return Promise.resolve();
    clearTimeout(this.#quem.relogio);
    return Promise.race([this.#roda(false), new Promise((pronto) => setTimeout(pronto, espera))]);
  }

  desdeAUltimaBusca() {
    return this.#quem ? Date.now() - this.#quem.ultimaBusca : Infinity;
  }

  #mudadas(linhas, tabela) {
    const copia = this.#quem.copia.rows[tabela];
    return [...linhas[tabela].values()].filter((linha) => copia[linha.id] !== emTexto(linha));
  }

  #apagadas(linhas, tabela) {
    return Object.keys(this.#quem.copia.rows[tabela]).filter((id) => !linhas[tabela].has(id));
  }

  /** Quem saiu da conta no meio da troca não deixa cópia para trás: ela faria o app apagar os treinos da conta. */
  #guardaCopia(quem) {
    if (this.#quem === quem) guarda(NOMES.nuvem(quem.conta), quem.copia);
  }

  /** Buscar e subir nunca rodam juntos: cada um espera o anterior acabar. */
  #roda(comBusca) {
    const quem = this.#quem;
    if (!quem) return Promise.resolve(NAO_DEU);
    const vez = this.#fila.then(() => this.#umaTroca(quem, comBusca));
    this.#fila = vez.catch(() => {});
    return vez;
  }

  async #umaTroca(quem, comBusca) {
    const saiu = () => this.#quem !== quem;
    if (saiu()) return NAO_DEU;
    clearTimeout(quem.denovo);
    quem.avisa({ situacao: 'subindo', faltando: 0 });
    try {
      const resultado = comBusca ? await this.#desce(quem) : { ok: true };
      if (saiu()) return NAO_DEU;
      await this.#sobeTudo(quem);
      if (saiu()) return NAO_DEU;
      quem.avisa({ situacao: 'ok', faltando: 0 });
      return resultado;
    } catch (erro) {
      if (saiu()) return NAO_DEU;
      const semRede = semInternet(erro);
      quem.avisa({ situacao: semRede ? 'semInternet' : 'erro', faltando: this.faltando() });
      quem.denovo = setTimeout(() => this.agenda(0), semRede ? 30e3 : 60e3);
      return NAO_DEU;
    }
  }

  async #desce(quem) {
    const perfil = await this.#nuvem.perfil(quem.conta);
    if (this.#quem !== quem) return NAO_DEU;
    quem.copia.tenant = perfil.tenant_id;
    const daNuvem = {};
    for (const tabela of TABELAS) daNuvem[tabela] = await this.#nuvem.linhasDe(tabela, perfil.tenant_id);
    if (this.#quem !== quem) return NAO_DEU;

    // daqui para baixo não tem await: o caderno não muda no meio da junção
    const { caderno, copia } = quem, ajustesDaNuvem = perfil.settings || {};
    const { juntas, copiaNova, mudou, contaVazia } = juntaLinhas(emLinhas(caderno), daNuvem, copia.rows);
    const ajustes = juntaAjustes(caderno.settings, ajustesDaNuvem, copia.settings);
    const mudouAjuste = emTexto(ajustes) !== emTexto(caderno.settings);
    if (mudouAjuste) caderno.settings = ajustes;
    poeNoCaderno(caderno, juntas);
    copia.rows = copiaNova;
    copia.settings = Object.keys(ajustesDaNuvem).length ? emTexto(ajustesDaNuvem) : null;
    quem.ultimaBusca = Date.now();
    this.#guardaCopia(quem);
    return { ok: true, mudou: mudou || mudouAjuste, contaVazia };
  }

  async #sobeTudo(quem) {
    const { copia, caderno, conta } = quem;
    if (!copia.tenant) {
      copia.tenant = (await this.#nuvem.perfil(conta)).tenant_id;
      if (this.#quem !== quem) return;
      this.#guardaCopia(quem);
    }
    const linhas = emLinhas(caderno);
    for (const tabela of TABELAS) if (!await this.#gravaMudadas(quem, linhas, tabela)) return;
    for (const tabela of [...TABELAS].reverse()) if (!await this.#apagaTiradas(quem, linhas, tabela)) return;
    const ajustes = emTexto(caderno.settings);
    if (copia.settings === ajustes) return;
    await this.#nuvem.gravaAjustes(conta, caderno.settings);
    copia.settings = ajustes;
    this.#guardaCopia(quem);
  }

  /** Diz se dá para continuar: false quando a pessoa saiu da conta no meio. */
  async #gravaMudadas(quem, linhas, tabela) {
    for (const parte of emPartes(this.#mudadas(linhas, tabela), GRAVA_POR_VEZ)) {
      await this.#nuvem.gravaLinhas(tabela, quem.copia.tenant, parte);
      if (this.#quem !== quem) return false;
      for (const linha of parte) quem.copia.rows[tabela][linha.id] = emTexto(linha);
      this.#guardaCopia(quem);
    }
    return true;
  }

  async #apagaTiradas(quem, linhas, tabela) {
    for (const parte of emPartes(this.#apagadas(linhas, tabela), APAGA_POR_VEZ)) {
      await this.#nuvem.apagaLinhas(tabela, quem.copia.tenant, parte);
      if (this.#quem !== quem) return false;
      for (const id of parte) delete quem.copia.rows[tabela][id];
      this.#guardaCopia(quem);
    }
    return true;
  }
}
