// A cara e a fala do Kilo quando falta água, comida ou sono, e o cartão que mata a sede ou a fome ali mesmo.
import { comArtigo } from '../../nucleo/comida.js';
import { listasDaDieta, segueDieta } from '../../nucleo/dieta.js';
import { lista, maiuscula, minuscula } from '../../nucleo/palavras.js';
import { balao } from '../../pecas/balao.js';
import { botaoGrande } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { CARAS } from '../../pecas/kilo/cara.js';

const FALAS = {
  sede: 'Que sede… me dá um copo?',
  fome: 'Minha barriga tá roncando!',
  sono: 'Dormi mal. Tô só o pó.',
  'sede-e-fome': 'Tô seco e com fome…',
  'sede-e-sono': 'Seco e sem dormir. Ai.',
  'fome-e-sono': 'Fome e sono, tudo junto…',
  'sede-e-fome-e-sono': 'Socorro! Cuida de mim?',
};

/** cara é a do dia: veja nucleo/cara.js. O que vier em bem aparece se nada falta: { fala, kilo }. */
export const kiloDoDia = ({ falta }, bem) => (falta ? html`${balao(FALAS[falta])}${CARAS[falta]}` : html`${balao(bem.fala)}${bem.kilo}`);

/** O recado de quem dormiu mal, para o treino por fazer. */
export const recadoDoCansaco = ({ cansaco }) => (cansaco ? `${cansaco}. Se pesar, vai de leve.` : '');

export const cartaoDoCuidado = (titulo, texto, botao) => html`<div class="cartao destaque entra"><h2>${titulo}</h2>${texto ? html`<p>${texto}</p>` : ''}${botao}</div>`;

const daAgua = ({ copos }) => cartaoDoCuidado('Hora da água', `${copos === 1 ? 'Falta 1 copo' : `Faltam ${copos} copos`} para matar a sede.`, botaoGrande('bebi', 'Bebi!'));

/** Quem segue uma dieta vê o que tem nela para esta refeição. */
function daComida({ refeicao }, caderno) {
  const alimentos = segueDieta(caderno) ? listasDaDieta(caderno)[refeicao.id] : [];
  return cartaoDoCuidado(`Hora d${comArtigo(refeicao)}`, maiuscula(lista(alimentos.map(({ nome }) => minuscula(nome)))), botaoGrande('comi', 'Comi!', { dados: html` data-v="${refeicao.id}"` }));
}

const CARTOES = { agua: daAgua, comida: daComida };
/** O cartão do cuidado que está com o botão grande, se algum está. */
export const oQueFalta = (cara, caderno) => (cara.botao ? CARTOES[cara.botao](cara, caderno) : '');
