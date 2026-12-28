// A troca dos cuidados do dia entre o aparelho e a conta. Roda à parte da troca dos treinos: se uma falha, a outra continua.
// Nos copos, o banco junta o que chega com o que já está lá, pelo maior de cada parte. Subir duas vezes, ou de dois lugares ao mesmo tempo, dá no mesmo.
import { comidaDesde, comidaPorSubir, confirmaComida } from './comida.js';
import { aguaDesde, chegouTudo, confirmaCuidados, cuidadosPorSubir, recebeCuidados } from './cuidados.js';
import { faltaATabela, semInternet } from './erros.js';
import { confirmaMarcas, faltaProcurarApagados, marcasDesde, marcasPorSubir } from './habitos.js';
import { confirmaSono, sonoDesde, sonoPorSubir } from './sono.js';
import { trocaColuna } from './troca-de-uma-coluna.js';

/** De quanto em quanto tempo olha de novo, para mostrar o que foi anotado em outro aparelho. */
const OLHA_DE_NOVO = 60e3, MUDOU_NO_MEIO = 1e3, SEM_INTERNET = 30e3;

/** O que o app junta, porque o banco troca a coluna inteira. */
const COLUNAS = [
  { coluna: 'sono', desde: sonoDesde, porSubir: sonoPorSubir, confirma: confirmaSono },
  { coluna: 'comida', desde: comidaDesde, porSubir: comidaPorSubir, confirma: confirmaComida },
  { coluna: 'habitos', desde: marcasDesde, porSubir: marcasPorSubir, confirma: confirmaMarcas },
];
const faltaSubir = () => cuidadosPorSubir().length > 0 || faltaProcurarApagados() || COLUNAS.some(({ porSubir }) => porSubir().length > 0);

export class TrocaDosCuidados {
  #nuvem;
  /** De quem é a troca de agora: { conta, avisa, relogio }. */
  #quem = null;
  #fila = Promise.resolve();

  constructor(nuvem) {
    this.#nuvem = nuvem;
  }

  /** avisa roda quando chega algo de outro aparelho. */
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
    if (!faltaSubir()) return Promise.resolve();
    return Promise.race([this.#roda(), new Promise((pronto) => setTimeout(pronto, espera))]);
  }

  #roda() {
    const quem = this.#quem;
    this.#fila = this.#fila.then(() => this.#umaTroca(quem));
    return this.#fila;
  }

  async #trocaCopos(quem, saiu) {
    const inicio = aguaDesde(), daConta = await this.#nuvem.cuidadosDesde(quem.conta, inicio);
    if (saiu()) return;
    if (confirmaCuidados(daConta, inicio)) quem.avisa();
    const linhas = cuidadosPorSubir();
    if (linhas.length) await this.#nuvem.gravaCuidados(quem.conta, linhas);
    if (!saiu()) confirmaCuidados(linhas);
  }

  async #umaTroca(quem) {
    const saiu = () => this.#quem !== quem;
    if (saiu()) return;
    clearTimeout(quem.relogio);
    let denovo = OLHA_DE_NOVO;
    try {
      await this.#trocaCopos(quem, saiu);
      let todasSubiram = true;
      for (const coluna of COLUNAS) {
        if (saiu()) return;
        todasSubiram = await trocaColuna(this.#nuvem, quem, saiu, coluna) && todasSubiram;
      }
      if (saiu()) return;
      if (chegouTudo()) quem.avisa();
      if (!todasSubiram) denovo = MUDOU_NO_MEIO;
      else if (faltaSubir()) denovo = 0; // a pessoa anotou mais enquanto isto rodava
    } catch (erro) {
      if (saiu()) return;
      // sem a tabela no banco, tudo fica no aparelho e só tenta de novo quando a pessoa anota algo ou volta ao app
      if (faltaATabela(erro)) return;
      if (semInternet(erro)) denovo = SEM_INTERNET;
    }
    this.agenda(denovo);
  }
}
