// Pisca e levanta o polegar: exercício feito, fim de treino calmo, o tema Menta e quem acordou normal.
import { html } from '../html.js';
import { BRACO_COM_POLEGAR, BRACO_PARADO, PERNAS, TRONCO, moldura, olho, piscando, traco } from './corpo.js';

const POLEGAR = html`<g class="k-joia">${BRACO_COM_POLEGAR}</g>`;
const BRILHO = html`<g class="k-brilha"><path class="k-anilha" d="M240 92l4 11l11 4l-11 4l-4 11l-4 -11l-11 -4l11 -4z"/></g>`;

const joia = (entra) => moldura('joia', html`${PERNAS}<g class="k-corpo">${TRONCO}${piscando(olho(98))}${traco('M131 154q11 -16 22 0')}${traco('M102 172q18 18 36 0')}${BRACO_PARADO}${POLEGAR}</g>${BRILHO}`, { entra });

export const JOIA = joia('cai');
export const JOIA_NO_LUGAR = joia('fica');
