// A troca de treinos entre o aparelho e a conta.
// Tudo fica no aparelho e sobe quando dá. O que mudou em outro aparelho desce.
// Se dois aparelhos mexem na mesma coisa, vale o último que subiu.
// Sobe o caderno guardado no aparelho junto com o desta aba, porque outra aba pode ter mudado algo.
import { osQueEsperam, osQueSePerdem } from '../nucleo/ajustes-que-esperam.js';
import { guardaCaderno, juntaComGuardado, trocaCaderno } from './caderno-guardado.js';
import { esqueceCopia, guardaCopia, leCopia, paraJuntar } from './copia.js';
import { semInternet } from './erros.js';
import { juntaAjustes, juntaLinhas } from './juncao.js';
import { TABELAS, emLinhas, emTexto, poeNoCaderno } from './linhas.js';
import { naVez } from './uma-aba-por-vez.js';

const GRAVA_POR_VEZ = 400, APAGA_POR_VEZ = 200;
const NAO_DEU = { ok: false };
/** Quanto esperar outra aba acabar a troca dela. Quem sobe já está fechando o app ou saindo da conta, e espera pouco. */
const ESPERA_A_OUTRA_ABA = 15e3, COM_PRESSA = 1000;

function* emPartes(itens, tamanho) {
  for (let i = 0; i < itens.length; i += tamanho) yield itens.slice(i, i + tamanho);
}

const mudadas = (linhas, copia, tabela) => [...linhas[tabela].values()].filter((linha) => copia.rows[tabela][linha.id] !== emTexto(linha));

/** O que ainda está na conta e a pessoa apagou. O que falta sem estar anotado como apagado não conta: volta na próxima busca. */
const tiradas = (linhas, apagados, copia, tabela) => Object.keys(copia.rows[tabela]).filter((id) => !linhas[tabela].has(id) && apagados.has(id));

const ajustesDaCopia = ({ settings }) => JSON.parse(settings || '{}');

export class Troca {
  #nuvem;
  /** De quem é a troca de agora: { conta, ultimaCopia, caderno, avisa, relogio, denovo, ultimaBusca }. */
  #quem = null;
  #fila = Promise.resolve();

  constructor(nuvem) {
    this.#nuvem = nuvem;
  }

  /** avisa recebe { situacao, faltando }, com situacao: subindo, ok, semInternet ou erro. */
  comeca(conta, caderno, avisa) {
    this.para();
    this.#quem = { conta, ultimaCopia: null, caderno, avisa, relogio: null, denovo: null, ultimaBusca: 0 };
  }

  para() {
    clearTimeout(this.#quem?.relogio);
    clearTimeout(this.#quem?.denovo);
    this.#quem = null;
  }

  esquece(conta) {
    esqueceCopia(conta);
  }

  /** Quantas mudanças ainda não subiram. */
  faltando() {
    return this.#conta((ajustes) => ajustes);
  }

  /** Quantas a pessoa perde se sair da conta sem elas subirem. A dieta e os hábitos não contam: eles esperam no aparelho. */
  perdeAoSair() {
    return this.#conta(osQueSePerdem);
  }

  /** A dieta e os hábitos, se a conta ainda não tem eles como estão aqui. */
  ajustesPorSubir() {
    if (!this.#quem) return null;
    const { tudo, copia } = this.#agora(this.#quem), daqui = osQueEsperam(tudo.settings);
    return emTexto(daqui) === emTexto(osQueEsperam(ajustesDaCopia(copia))) ? null : daqui;
  }

  /** queContam recebe os ajustes e devolve os que entram na conta. */
  #conta(queContam) {
    if (!this.#quem) return 0;
    const { tudo, linhas, apagados, copia } = this.#agora(this.#quem);
    let quantas = copia.settings && emTexto(queContam(tudo.settings)) === emTexto(queContam(ajustesDaCopia(copia))) ? 0 : 1;
    for (const tabela of TABELAS) quantas += mudadas(linhas, copia, tabela).length + tiradas(linhas, apagados, copia, tabela).length;
    return quantas;
  }

  /**
   * Busca o que está na conta, junta com o do aparelho e sobe o resto. Devolve { ok, mudou, contaVazia }.
   * espera(novo) diz se esta aba ainda não pode mostrar o caderno novo. Ele fica guardado, e ela recebe depois.
   */
  busca(espera = () => false) {
    return this.#roda({ desce: (quem) => this.#desce(quem, espera) });
  }

  /** Sobe daqui a pouco, para juntar várias mudanças numa subida só. */
  agenda(espera = 900) {
    if (!this.#quem) return;
    clearTimeout(this.#quem.relogio);
    this.#quem.relogio = setTimeout(() => this.#roda(), espera);
  }

  /** Sobe já, mas não faz ninguém esperar mais que isso. */
  sobe(espera = 3000) {
    if (!this.#quem) return Promise.resolve();
    clearTimeout(this.#quem.relogio);
    return Promise.race([this.#roda({ paciencia: COM_PRESSA }), new Promise((pronto) => setTimeout(pronto, espera))]);
  }

  desdeAUltimaBusca() {
    return this.#quem ? Date.now() - this.#quem.ultimaBusca : Infinity;
  }

  /** O caderno e a cópia como estão agora, com o que as outras abas guardaram. */
  #agora(quem) {
    const { tudo, apagados } = juntaComGuardado(quem.conta, quem.caderno);
    quem.ultimaCopia = leCopia(quem.conta, tudo, quem.ultimaCopia);
    return { tudo, linhas: emLinhas(tudo), apagados, copia: quem.ultimaCopia.copia };
  }

  /**
   * Anota na cópia o que a conta confirmou. Ela nunca fica na frente do caderno guardado:
   * por isso só é guardada depois dele, e nunca por quem saiu da conta no meio da troca.
   */
  #confirma(quem, anota) {
    const { copia } = this.#agora(quem);
    anota(copia);
    if (guardaCaderno(quem.conta, quem.caderno)) quem.ultimaCopia = guardaCopia(quem.conta, copia);
  }

  /** Buscar e subir nunca rodam juntos: cada um espera o anterior acabar, também o das outras abas. */
  #roda({ desce = async () => ({ ok: true }), paciencia = ESPERA_A_OUTRA_ABA } = {}) {
    const quem = this.#quem;
    if (!quem) return Promise.resolve(NAO_DEU);
    const vez = this.#fila.then(() => naVez(quem.conta, paciencia, () => this.#umaTroca(quem, desce)));
    this.#fila = vez.catch(() => {});
    return vez;
  }

  async #umaTroca(quem, desce) {
    const saiu = () => this.#quem !== quem;
    if (saiu()) return NAO_DEU;
    clearTimeout(quem.denovo);
    quem.avisa({ situacao: 'subindo', faltando: 0 });
    try {
      const resultado = await desce(quem);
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

  async #desce(quem, espera) {
    // a cópia de antes da busca: o que outra aba subir daqui em diante pode não vir nela, e não é coisa apagada em outro aparelho
    const { copia: copiaDeAntes } = this.#agora(quem);
    const perfil = await this.#nuvem.perfil(quem.conta);
    if (this.#quem !== quem) return NAO_DEU;
    const daNuvem = {};
    for (const tabela of TABELAS) daNuvem[tabela] = await this.#nuvem.linhasDe(tabela, perfil.tenant_id);
    if (this.#quem !== quem) return NAO_DEU;

    // daqui para baixo não tem await: o caderno não muda no meio da junção
    const { tudo, linhas, apagados, copia: copiaDeAgora } = this.#agora(quem), ajustesDaNuvem = perfil.settings || {};
    const { juntas, copiaNova, contaVazia } = juntaLinhas(linhas, daNuvem, paraJuntar(copiaDeAntes.rows, copiaDeAgora.rows, linhas, apagados));
    const novo = { settings: juntaAjustes(tudo.settings, ajustesDaNuvem, copiaDeAntes.settings) };
    poeNoCaderno(novo, juntas);
    const { coube, mudou } = trocaCaderno(quem.conta, quem.caderno, novo, espera);
    const copia = {
      ...copiaDeAntes, tenant: perfil.tenant_id, rows: copiaNova, settings: Object.keys(ajustesDaNuvem).length ? emTexto(ajustesDaNuvem) : null,
    };
    quem.ultimaCopia = coube ? guardaCopia(quem.conta, copia) : { ...quem.ultimaCopia, copia };
    quem.ultimaBusca = Date.now();
    return { ok: true, mudou, contaVazia };
  }

  async #sobeTudo(quem) {
    if (!this.#agora(quem).copia.tenant) {
      const { tenant_id: tenant } = await this.#nuvem.perfil(quem.conta);
      if (this.#quem !== quem) return;
      this.#confirma(quem, (copia) => { copia.tenant = tenant; });
    }
    const { tudo, linhas } = this.#agora(quem);
    for (const tabela of TABELAS) if (!await this.#gravaMudadas(quem, linhas, tabela)) return;
    for (const tabela of [...TABELAS].reverse()) if (!await this.#apagaTiradas(quem, tabela)) return;
    if (this.#agora(quem).copia.settings !== emTexto(tudo.settings)) await this.#gravaAjustes(quem);
  }

  /** Os ajustes sobem todos juntos. Por isso olha os da conta antes: outro aparelho pode ter mudado a meta ou o deload depois da última busca. */
  async #gravaAjustes(quem) {
    const { settings } = await this.#nuvem.perfil(quem.conta);
    if (this.#quem !== quem) return;
    const { tudo, copia } = this.#agora(quem), juntos = juntaAjustes(tudo.settings, settings || {}, copia.settings), ajustes = emTexto(juntos);
    quem.caderno.settings = juntos;
    guardaCaderno(quem.conta, quem.caderno);
    if (ajustes !== emTexto(settings || {})) await this.#nuvem.gravaAjustes(quem.conta, juntos);
    if (this.#quem === quem) this.#confirma(quem, (nova) => { nova.settings = ajustes; });
  }

  /** Diz se dá para continuar: false quando a pessoa saiu da conta no meio. */
  async #gravaMudadas(quem, linhas, tabela) {
    const { copia } = this.#agora(quem);
    for (const parte of emPartes(mudadas(linhas, copia, tabela), GRAVA_POR_VEZ)) {
      await this.#nuvem.gravaLinhas(tabela, copia.tenant, parte);
      if (this.#quem !== quem) return false;
      this.#confirma(quem, ({ rows }) => { for (const linha of parte) rows[tabela][linha.id] = emTexto(linha); });
    }
    return true;
  }

  /** Olha o caderno de novo a cada parte: o treino apagado pode ter voltado por outra aba enquanto isto rodava. */
  async #apagaTiradas(quem, tabela) {
    for (;;) {
      const { linhas, apagados, copia } = this.#agora(quem);
      const parte = tiradas(linhas, apagados, copia, tabela).slice(0, APAGA_POR_VEZ);
      if (!parte.length) return true;
      await this.#nuvem.apagaLinhas(tabela, copia.tenant, parte);
      if (this.#quem !== quem) return false;
      this.#confirma(quem, ({ rows }) => { for (const id of parte) delete rows[tabela][id]; });
    }
  }
}
