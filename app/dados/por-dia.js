// O que a pessoa anota por dia e mora numa coluna da tabela dos cuidados, como as refeições e as marcas dos hábitos.
// Fica fora do caderno, num nome só dele, para a conta de cada um. O que mudou em dois lugares se junta: por isso dá para juntar e subir de novo sem repetir.
import { apaga, guarda, leObjeto } from './aparelho.js';
import { chegouNovidade, cuidou, naoGuardou, temNovidade } from './avisos-dos-cuidados.js';
import { caderno } from './caderno.js';
import { emTexto } from './linhas.js';

const iguais = (um, outro) => emTexto(um) === emTexto(outro);

export class AnotadoPorDia {
  #jeito;
  /** Os dias como a conta confirmou, no mesmo formato de caderno[campo]. */
  #naConta = {};

  /**
   * nome(conta) é onde fica no aparelho, campo o nome dele em caderno e coluna o do banco. junta(umas, outras) junta dois conjuntos de dias.
   * primeiroDia(agora) é o mais velho que o app ainda mostra. limpa(dias) tira o que foi apagado de vez.
   */
  constructor({ nome, campo, coluna, junta, primeiroDia, limpa = (dias) => dias }) {
    this.#jeito = { nome, campo, coluna, junta, primeiroDia, limpa };
  }

  get #dias() { return caderno[this.#jeito.campo]; }
  set #dias(dias) { caderno[this.#jeito.campo] = dias; }
  get #nomeDaVez() { return this.#jeito.nome(caderno.pessoa.id); }

  /** Os dias com algo que a conta ainda não tem, ou que ainda precisa sair dela. */
  #porSubir() {
    return Object.keys(this.#dias).filter((dia) => !iguais(this.#naConta[dia] ?? {}, this.#dias[dia]));
  }

  #guardaTudo() {
    if (!guarda(this.#nomeDaVez, { [this.#jeito.campo]: this.#dias, naConta: this.#naConta })) naoGuardou();
  }

  /** Dos dias que não aparecem mais, só ficam os que ainda não subiram. Diz se tirou algum. */
  #tiraVelhos() {
    const desde = this.#jeito.primeiroDia(Date.now()), ficam = new Set(this.#porSubir()), velhos = Object.keys(this.#dias).filter((dia) => dia < desde && !ficam.has(dia));
    for (const dia of velhos) {
      delete this.#dias[dia];
      delete this.#naConta[dia];
    }
    return velhos.length > 0;
  }

  /** Traz para a memória o que outra aba guardou. */
  recebe() {
    const { campo, junta, limpa } = this.#jeito, guardado = leObjeto(this.#nomeDaVez), guardados = guardado?.[campo] ?? {}, antes = this.#dias;
    this.#naConta = junta(this.#naConta, guardado?.naConta);
    this.#dias = limpa(junta(antes, guardados));
    chegouNovidade(!iguais(antes, this.#dias));
    if (!iguais(guardados, limpa(guardados))) this.#guardaTudo(); // o que foi apagado sai também do aparelho
  }

  /** Roda logo depois de abrir o caderno da pessoa. */
  abre() {
    this.#naConta = {};
    this.recebe();
    if (this.#tiraVelhos()) this.#guardaTudo();
  }

  /** comoFica(anotacao) recebe o que está anotado agora, em qualquer aba, e devolve o novo. */
  muda(dia, id, comoFica) {
    this.recebe();
    const doDia = this.#dias[dia];
    this.#dias = { ...this.#dias, [dia]: { ...doDia, [id]: comoFica(doDia?.[id]) } };
    this.#guardaTudo();
    cuidou();
  }

  /** O que falta subir, em linhas inteiras: [{ dia, [coluna] }]. */
  porSubir() {
    return this.#porSubir().sort().map((dia) => ({ dia, [this.#jeito.coluna]: this.#dias[dia] }));
  }

  /** Desde qual linha da conta o app precisa olhar. */
  desde() {
    return [this.#jeito.primeiroDia(Date.now()), ...this.#porSubir()].sort()[0];
  }

  /** A conta tem estas linhas, porque vieram dela ou porque acabaram de subir. Diz se falta mostrar algo nesta aba. */
  confirma(linhas) {
    this.recebe();
    const { coluna, junta, limpa } = this.#jeito, antes = [this.#dias, this.#naConta];
    const daConta = Object.fromEntries(linhas.filter((linha) => linha[coluna]).map((linha) => [linha.dia, linha[coluna]]));
    this.#naConta = { ...this.#naConta, ...daConta };
    this.#dias = limpa(junta(this.#dias, daConta));
    this.#tiraVelhos();
    chegouNovidade(!iguais(antes[0], this.#dias));
    if (!iguais(antes, [this.#dias, this.#naConta])) this.#guardaTudo();
    return temNovidade();
  }

  /** A pessoa está saindo da conta. O que não subiu espera no aparelho, no nome desta conta, até ela voltar. */
  sai() {
    this.recebe();
    if (this.#porSubir().length) this.#guardaTudo();
    else apaga(this.#nomeDaVez);
  }
}
