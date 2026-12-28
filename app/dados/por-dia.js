// O que a pessoa anota por dia e mora numa coluna da tabela dos cuidados, como as refeições e as marcas dos hábitos.
// Fica fora do caderno, num nome só dele, para a conta de cada um. O que mudou em dois lugares se junta: por isso dá para juntar e subir de novo sem repetir.
import { apaga } from './aparelho.js';
import { chegouNovidade, cuidou, temNovidade } from './avisos-dos-cuidados.js';
import { caderno } from './caderno.js';
import { Guardado, soEstes } from './guardado.js';
import { emTexto } from './linhas.js';
import { Olhada } from './olhada.js';

const iguais = (um, outro) => emTexto(um) === emTexto(outro);

export class AnotadoPorDia {
  #jeito;
  #guardado;
  #olhada;
  /** Os dias como a conta confirmou, no mesmo formato de caderno[campo]. */
  #naConta = {};

  /**
   * nome(conta) é onde fica no aparelho, campo o nome dele em caderno e coluna o do banco. junta(umas, outras) junta dois conjuntos de dias.
   * primeiroDia(agora) é o mais velho que ainda pode mudar. limpa(dias) tira o que foi apagado de vez, e devolve os mesmos dias se não tem o que tirar.
   */
  constructor({ nome, campo, coluna, junta, primeiroDia, limpa = (dias) => dias }) {
    this.#jeito = { nome, campo, coluna, junta, limpa };
    this.#guardado = new Guardado(() => this.#nomeDaVez);
    this.#olhada = new Olhada(primeiroDia);
  }

  get #dias() { return caderno[this.#jeito.campo]; }
  set #dias(dias) { caderno[this.#jeito.campo] = dias; }
  get #nomeDaVez() { return this.#jeito.nome(caderno.pessoa.id); }

  /** Os dias com algo que a conta ainda não tem, ou que ainda precisa sair dela. */
  #porSubir() {
    return Object.keys(this.#dias).filter((dia) => !iguais(this.#naConta[dia] ?? {}, this.#dias[dia]));
  }

  #guardaTudo() {
    this.#guardado.guarda({ [this.#jeito.campo]: this.#dias, naConta: this.#naConta });
  }

  /** Traz para a memória o que outra aba guardou. */
  recebe() {
    const { campo, junta, limpa } = this.#jeito, novo = this.#guardado.novidade(), antes = this.#dias;
    if (!novo && limpa(antes) === antes) return;
    const guardados = novo?.[campo] ?? antes;
    this.#naConta = junta(this.#naConta, novo?.naConta);
    this.#dias = limpa(junta(antes, guardados));
    chegouNovidade(!iguais(antes, this.#dias));
    if (limpa(guardados) !== guardados) this.#guardaTudo(); // o que foi apagado sai também do aparelho
  }

  /** Roda logo depois de abrir o caderno da pessoa. */
  abre() {
    this.#naConta = {};
    this.#guardado.esquece();
    this.#olhada.recomeca();
    this.recebe();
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
    return [this.#olhada.desde(), ...this.#porSubir()].sort()[0];
  }

  /** A conta tem estas linhas, porque vieram dela, desde o dia inicio, ou porque acabaram de subir. Diz se falta mostrar algo nesta aba. */
  confirma(linhas, inicio = null) {
    this.recebe();
    if (inicio) this.#olhada.olhou();
    const { coluna, junta, limpa } = this.#jeito, antes = this.#dias, jaNaConta = this.#naConta;
    const daConta = Object.fromEntries(linhas.filter((linha) => linha[coluna]).map((linha) => [linha.dia, linha[coluna]]));
    this.#naConta = { ...this.#naConta, ...daConta };
    this.#dias = limpa(junta(this.#dias, daConta));
    const mudouEm = (uns, outros) => Object.keys(daConta).some((dia) => !iguais(uns[dia], outros[dia])), mudou = mudouEm(antes, this.#dias);
    chegouNovidade(mudou);
    if (mudou || mudouEm(jaNaConta, this.#naConta)) this.#guardaTudo();
    return temNovidade();
  }

  /** A pessoa está saindo da conta. Só o que não subiu espera no aparelho, no nome desta conta, até ela voltar. */
  sai() {
    this.recebe();
    const ficam = this.#porSubir();
    if (ficam.length) this.#guardado.guarda({ [this.#jeito.campo]: soEstes(this.#dias, ficam), naConta: soEstes(this.#naConta, ficam) });
    else apaga(this.#nomeDaVez);
  }
}
