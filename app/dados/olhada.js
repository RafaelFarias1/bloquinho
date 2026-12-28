// De qual dia em diante olhar na conta. O aparelho guarda tudo, desde o primeiro dia anotado: por isso cada abertura do app busca uma vez a conta inteira.
// Depois disso, só os dias que ainda podem mudar.
export const DESDE_SEMPRE = '0001-01-01';

export class Olhada {
  #primeiroDia;
  #desde = DESDE_SEMPRE;

  /** primeiroDia(agora) é o mais velho que ainda pode mudar. */
  constructor(primeiroDia) {
    this.#primeiroDia = primeiroDia;
  }

  recomeca() {
    this.#desde = DESDE_SEMPRE;
  }

  desde() {
    return this.#desde;
  }

  /** O que a conta tinha já chegou. A próxima começa daqui, mesmo que o app passe dias aberto sem internet. */
  olhou() {
    this.#desde = this.#primeiroDia(Date.now());
  }
}
