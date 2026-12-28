// As refeições que a pessoa anota. Ficam fora do caderno, num nome só delas, para a conta de cada um. A dieta mora nos ajustes: veja dieta.js.
// A mesma refeição mudada em dois lugares se junta pela última: veja juntaRefeicao, em nucleo/comida.js. Por isso dá para juntar e subir de novo sem repetir.
import { ontemDe } from '../nucleo/agua.js';
import { anotaPorCima, juntaComidas, semResposta } from '../nucleo/comida.js';
import { NOMES, apaga, guarda, leObjeto } from './aparelho.js';
import { chegouNovidade, cuidou, naoGuardou, temNovidade } from './avisos-dos-cuidados.js';
import { caderno, mudaAjustes } from './caderno.js';
import { emTexto } from './linhas.js';

/** As refeições como a conta confirmou, no mesmo formato de caderno.comidas. */
let naConta = {};

const nomeDaVez = () => NOMES.comida(caderno.pessoa.id);
const iguais = (um, outro) => emTexto(um) === emTexto(outro);

/** Os dias com refeição que a conta ainda não tem. */
const diasPorSubir = () => Object.keys(caderno.comidas).filter((dia) => !iguais(naConta[dia], caderno.comidas[dia]));

function guardaTudo() {
  if (!guarda(nomeDaVez(), { comidas: caderno.comidas, naConta })) naoGuardou();
}

/** Traz para a memória o que outra aba guardou. */
export function juntaComidaGuardada() {
  const guardado = leObjeto(nomeDaVez()), antes = caderno.comidas;
  if (!guardado) return;
  naConta = juntaComidas(naConta, guardado.naConta);
  caderno.comidas = juntaComidas(antes, guardado.comidas);
  chegouNovidade(!iguais(antes, caderno.comidas));
}

/** Roda logo depois de abrir o caderno da pessoa. Dos dias que não aparecem mais, só ficam os que ainda não subiram. */
export function abreComida() {
  naConta = {};
  juntaComidaGuardada();
  const ontem = ontemDe(Date.now()), ficam = new Set(diasPorSubir());
  const velhos = Object.keys(caderno.comidas).filter((dia) => dia < ontem && !ficam.has(dia));
  if (!velhos.length) return;
  for (const dia of velhos) {
    delete caderno.comidas[dia];
    delete naConta[dia];
  }
  guardaTudo();
}

/** muda(refeicao) recebe a refeição que está anotada agora, em qualquer aba, e devolve a nova. */
function mudaRefeicao(dia, id, muda) {
  juntaComidaGuardada();
  const doDia = caderno.comidas[dia];
  caderno.comidas = { ...caderno.comidas, [dia]: { ...doDia, [id]: muda(doDia?.[id]) } };
  guardaTudo();
  cuidou();
}

/** resposta é o que a ficha montou: veja nucleo/ficha-da-comida.js. A de antes não fica guardada. */
export const anotaRefeicao = (dia, id, resposta) => mudaRefeicao(dia, id, (antes) => anotaPorCima(antes, resposta, Date.now()));
export const deixaSemAnotar = (dia, id) => mudaRefeicao(dia, id, (antes) => semResposta(antes, Date.now()));

/** Desligar só tira a comida das telas: as refeições e a dieta continuam guardadas. */
export const ligaComida = (valor) => mudaAjustes({ comidaLigada: { valor, quando: Date.now() } });

/** O que falta subir, em linhas inteiras: [{ dia, comida }]. */
export const comidaPorSubir = () => diasPorSubir().sort().map((dia) => ({ dia, comida: caderno.comidas[dia] }));

/** Desde qual linha da conta o app precisa olhar. */
export const comidaDesde = () => [ontemDe(Date.now()), ...diasPorSubir()].sort()[0];

/** A conta tem estas linhas, porque vieram dela ou porque acabaram de subir. Diz se falta mostrar algo nesta aba. */
export function confirmaComida(linhas) {
  juntaComidaGuardada();
  const daConta = Object.fromEntries(linhas.filter(({ comida }) => comida).map(({ dia, comida }) => [dia, comida]));
  const antes = [caderno.comidas, naConta];
  naConta = juntaComidas(naConta, daConta);
  caderno.comidas = juntaComidas(caderno.comidas, daConta);
  chegouNovidade(!iguais(antes[0], caderno.comidas));
  if (!iguais(antes, [caderno.comidas, naConta])) guardaTudo();
  return temNovidade();
}

/** A pessoa está saindo da conta. O que não subiu espera no aparelho, no nome desta conta, até ela voltar. */
export function limpaComida() {
  juntaComidaGuardada();
  if (diasPorSubir().length) guardaTudo();
  else apaga(nomeDaVez());
}
