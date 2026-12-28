// Sair da conta apaga o caderno do aparelho, com os ajustes. A dieta e os hábitos que não subiram esperam no nome desta conta.
import { NOMES, apaga, guarda, leObjeto } from './aparelho.js';
import { caderno, salva } from './caderno.js';
import { juntaEscolhas } from './juncao.js';

/** porSubir é null se não falta nada. */
export function guardaAjustesAteVoltar(conta, porSubir) {
  if (porSubir) guarda(NOMES.dieta(conta), porSubir);
  else apaga(NOMES.dieta(conta));
}

/** Roda logo depois de abrir o caderno da pessoa. Com a hora de cada escolha, a que esperou só vale onde é a última. */
export function trazAjustesQueEsperaram() {
  const guardados = leObjeto(NOMES.dieta(caderno.pessoa.id));
  if (!guardados) return;
  caderno.settings = juntaEscolhas(guardados, null, caderno.settings);
  salva();
}
