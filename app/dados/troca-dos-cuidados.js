// A troca dos cuidados do dia entre o aparelho e a conta. Roda à parte da troca dos treinos: se uma falha, a outra continua.
// O banco junta o que chega com o que já está lá, pelo maior de cada parte. Subir duas vezes, ou de dois lugares ao mesmo tempo, dá no mesmo.
import { ontemDe } from '../nucleo/agua.js';
import { confirmaCuidados, cuidadosPorSubir, recebeCuidados } from './cuidados.js';
import { faltaATabela, semInternet } from './erros.js';

/** De quanto em quanto tempo olha de novo, para mostrar o copo anotado em outro aparelho. */
const OLHA_DE_NOVO = 60e3, SEM_INTERNET = 30e3;

export class TrocaDosCuidados {
  #nuvem;
  /** De quem é a troca de agora: { conta, avisa, relogio }. */
  #quem = null;
  #fila = Promise.resolve();

  constructor(nuvem) {
    this.#nuvem = nuvem;
  }

  /** avisa roda quando chegam copos de outro aparelho. */
  comeca(conta, avisa) {
    this.para();
    this.#quem = { conta, avisa, relogio: null };
    this.#fila = Promise.resolve(); // um pedido de antes que não responde não segura esta conta
    this.agenda(0);
  }

  para() {
    clearTimeout(this.#quem?.relogio);
    this.#quem = null;
  }

  /** Busca e sobe daqui a pouco, para juntar vários toques numa vez só. */
  agenda(espera = 900) {
    if (!this.#quem) return;
    clearTimeout(this.#quem.relogio);
    this.#quem.relogio = setTimeout(() => this.#roda(), espera);
  }

  /** Sobe já o que falta, se falta algo, mas não faz ninguém esperar mais que isso. */
  sobe(espera) {
    if (!this.#quem) return Promise.resolve();
    recebeCuidados();
    if (!cuidadosPorSubir().length) return Promise.resolve();
    return Promise.race([this.#roda(), new Promise((pronto) => setTimeout(pronto, espera))]);
  }

  #roda() {
    const quem = this.#quem;
    this.#fila = this.#fila.then(() => this.#umaTroca(quem));
    return this.#fila;
  }

  async #umaTroca(quem) {
    const saiu = () => this.#quem !== quem;
    if (saiu()) return;
    clearTimeout(quem.relogio);
    let denovo = OLHA_DE_NOVO;
    try {
      const daConta = await this.#nuvem.cuidadosDesde(quem.conta, ontemDe(Date.now()));
      if (saiu()) return;
      const mudou = confirmaCuidados(daConta), linhas = cuidadosPorSubir();
      if (mudou) quem.avisa();
      if (linhas.length) await this.#nuvem.gravaCuidados(quem.conta, linhas);
      if (saiu()) return;
      confirmaCuidados(linhas);
      if (cuidadosPorSubir().length) denovo = 0; // a pessoa bebeu mais enquanto isto rodava
    } catch (erro) {
      if (saiu()) return;
      // sem a tabela no banco, a água fica no aparelho e só tenta de novo quando a pessoa mexe nela ou volta ao app
      if (faltaATabela(erro)) return;
      if (semInternet(erro)) denovo = SEM_INTERNET;
    }
    this.agenda(denovo);
  }
}
