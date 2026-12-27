// Pisca e levanta o polegar: exercício feito e fim de treino calmo.
import { html } from '../html.js';
import { BRACO_PARADO, PERNAS, TRONCO, membro, moldura, olho, piscando, traco } from './corpo.js';

const POLEGAR = html`<g class="k-joia">${membro('M188 170q18 2 26 -14')}<circle class="k-punho" cx="217" cy="146" r="15"/><path class="k-membro k-dedo" d="M213 140V116"/></g>`;
const BRILHO = html`<g class="k-brilha"><path class="k-anilha" d="M240 92l4 11l11 4l-11 4l-4 11l-4 -11l-11 -4l11 -4z"/></g>`;

export const JOIA = moldura('joia', html`${PERNAS}<g class="k-corpo">${TRONCO}${piscando(olho(98))}${traco('M131 154q11 -16 22 0')}${traco('M102 172q18 18 36 0')}${BRACO_PARADO}${POLEGAR}</g>${BRILHO}`);
