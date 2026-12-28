// Flutua de pernas cruzadas, com os anéis se abrindo em volta: a pausa para respirar, a yoga e o hábito da calma.
import { html } from '../html.js';
import { OLHOS_FECHADOS, TRONCO, membro, moldura, traco } from './corpo.js';

const HALOS = Array.from({ length: 3 }, () => html`<g class="k-halo-que-abre"><circle cx="120" cy="150" r="104"/></g>`);
const SOMBRA = html`<ellipse class="k-sombra" cx="120" cy="256" rx="58" ry="5"/>`;

const medita = (entra) => moldura('medita', html`<g class="k-corpo">${membro('M74 220Q96 246 150 236')}${membro('M166 220Q144 246 90 236')}${TRONCO}${OLHOS_FECHADOS}${traco('M106 172q14 11 28 0')}
  ${membro('M54 176Q22 192 42 218')}${membro('M186 176Q218 192 198 218')}<circle class="k-punho" cx="44" cy="220" r="10"/><circle class="k-punho" cx="196" cy="220" r="10"/></g>`, { entra, fora: html`${HALOS}${SOMBRA}` });

export const MEDITA = medita('cai');
export const MEDITA_NO_LUGAR = medita('fica');
