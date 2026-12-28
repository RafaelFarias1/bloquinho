// Um nome guardado no aparelho que mais de uma aba usa. O app guarda tudo desde o primeiro dia: sem mudança, não vale a pena ler e juntar tudo de novo a cada desenho.
import { guarda, le } from './aparelho.js';
import { naoGuardou } from './avisos-dos-cuidados.js';

export class Guardado {
  #nome;
  /** O texto que esta aba já tem na memória, ou null. */
  #visto = null;

  /** nome() é o nome no aparelho, da conta aberta agora. */
  constructor(nome) {
    this.#nome = nome;
  }

  /** O que outra aba guardou depois da última vez que esta leu ou guardou, ou null. */
  novidade() {
    const texto = le(this.#nome());
    if (texto === this.#visto) return null;
    this.#visto = texto;
    try {
      return JSON.parse(texto);
    } catch {
      return null; // o que está guardado não se lê
    }
  }

  guarda(valor) {
    const texto = JSON.stringify(valor);
    if (guarda(this.#nome(), texto)) this.#visto = texto;
    else naoGuardou();
  }

  /** A memória ficou vazia: a próxima leitura traz tudo. */
  esquece() {
    this.#visto = null;
  }
}

/** Só estes dias ou ids, dos que tem. */
export const soEstes = (tudo, quais) => Object.fromEntries(quais.filter((qual) => qual in tudo).map((qual) => [qual, tudo[qual]]));
