// A dieta que a pessoa segue. Fica nos ajustes, junto com as outras preferências, e se junta entre abas e aparelhos refeição por refeição.
import { diasDeDietaAndando, dietaComListas, respondeuDaDieta } from '../nucleo/dieta.js';
import { caderno, mudaAjustes } from './caderno.js';

const segue = (valor) => ({ segueDieta: { valor, quando: Date.now() } });

/** Vale na hora para toda refeição sem anotação. A lista fica guardada para quem para de seguir. */
export const comecaASeguir = () => mudaAjustes(segue(true));
export const paraDeSeguir = () => mudaAjustes(segue(false));

/** Um toque no menos (-1) ou no mais (1) do plano da meta. */
export const andaDiasDeDieta = (sentido) => mudaAjustes({ diasDeDieta: diasDeDietaAndando(caderno, sentido, Date.now()) });

/** "Tenho a minha" já responde a pergunta, mas a pessoa só segue a dieta depois de guardar. A hora 1 perde para o que ela já escolheu em outro aparelho. */
export const vaiMontarDieta = () => { if (!respondeuDaDieta(caderno)) mudaAjustes({ segueDieta: { valor: false, quando: 1 } }); };

/** listas são os alimentos de cada refeição, e antes é como elas estavam quando a pessoa abriu. */
export const guardaDieta = (listas, antes) => mudaAjustes({ dieta: dietaComListas(caderno, listas, antes, Date.now()), ...segue(true) });
