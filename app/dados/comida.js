// As refeições que a pessoa anota: veja por-dia.js. A dieta mora nos ajustes: veja dieta.js.
// A mesma refeição mudada em dois lugares se junta pela última: veja juntaRefeicao, em nucleo/comida.js.
import { anotaPorCima, juntaComidas, semResposta } from '../nucleo/comida.js';
import { ultimosDias } from '../nucleo/sono.js';
import { NOMES } from './aparelho.js';
import { mudaAjustes } from './caderno.js';
import { AnotadoPorDia } from './por-dia.js';

/** As telas mudam hoje e ontem, e outro aparelho pode subir atrasado o que anotou nestes dias. */
const refeicoes = new AnotadoPorDia({ nome: NOMES.comida, campo: 'comidas', coluna: 'comida', junta: juntaComidas, primeiroDia: (agora) => ultimosDias(agora).at(-1) });

export const abreComida = () => refeicoes.abre();
export const juntaComidaGuardada = () => refeicoes.recebe();
export const limpaComida = () => refeicoes.sai();
/** Para a troca com a conta: veja troca-de-uma-coluna.js. */
export const comidaDesde = () => refeicoes.desde();
export const comidaPorSubir = () => refeicoes.porSubir();
export const confirmaComida = (linhas, inicio) => refeicoes.confirma(linhas, inicio);

/** resposta é o que a ficha montou: veja nucleo/ficha-da-comida.js. A de antes não fica guardada. */
export const anotaRefeicao = (dia, id, resposta) => refeicoes.muda(dia, id, (antes) => anotaPorCima(antes, resposta, Date.now()));
export const deixaSemAnotar = (dia, id) => refeicoes.muda(dia, id, (antes) => semResposta(antes, Date.now()));

/** Desligar só tira a comida das telas: as refeições e a dieta continuam guardadas. */
export const ligaComida = (valor) => mudaAjustes({ comidaLigada: { valor, quando: Date.now() } });
