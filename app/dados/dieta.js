// A dieta que a pessoa segue. Fica nos ajustes, junto com as outras preferências, e se junta entre abas e aparelhos refeição por refeição.
import { dietaComListas, respondeuDaDieta } from '../nucleo/dieta.js';
import { NOMES, apaga, guarda, leObjeto } from './aparelho.js';
import { caderno, mudaAjustes, salva } from './caderno.js';
import { juntaEscolhas } from './juncao.js';

const segue = (valor) => ({ segueDieta: { valor, quando: Date.now() } });

/** Vale na hora para toda refeição sem anotação. A lista fica guardada para quem para de seguir. */
export const comecaASeguir = () => mudaAjustes(segue(true));
export const paraDeSeguir = () => mudaAjustes(segue(false));

/** "Tenho a minha" já responde a pergunta, mas a pessoa só segue a dieta depois de guardar. A hora 1 perde para o que ela já escolheu em outro aparelho. */
export const vaiMontarDieta = () => { if (!respondeuDaDieta(caderno)) mudaAjustes({ segueDieta: { valor: false, quando: 1 } }); };

/** listas são os alimentos de cada refeição, e antes é como elas estavam quando a pessoa abriu. */
export const guardaDieta = (listas, antes) => mudaAjustes({ dieta: dietaComListas(caderno, listas, antes, Date.now()), ...segue(true) });

/** Sair da conta apaga o caderno do aparelho, com os ajustes. A dieta que não subiu espera no nome desta conta. porSubir é null se não falta nada. */
export function guardaDietaAteVoltar(conta, porSubir) {
  if (porSubir) guarda(NOMES.dieta(conta), porSubir);
  else apaga(NOMES.dieta(conta));
}

/** Roda logo depois de abrir o caderno da pessoa. Com a hora de cada escolha, a dieta que esperou só vale onde é a última. */
export function trazDietaQueEsperou() {
  const guardada = leObjeto(NOMES.dieta(caderno.pessoa.id));
  if (!guardada) return;
  caderno.settings = juntaEscolhas(guardada, null, caderno.settings);
  salva();
}
