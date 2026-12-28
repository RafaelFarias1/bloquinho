// Ri até chorar: a besteira e a comida fora da dieta.
import { html } from '../html.js';
import { FELIZ, PERNAS, TRONCO, membro, moldura } from './corpo.js';

const LAGRIMAS = [72, 168].map((x) => html`<g class="k-chora"><path class="k-gota" d="M${x} 140q-8.1 11.7 0 15.3q8.1 -3.6 0 -15.3z"/></g>`);
const RISADA = html`<g class="k-ha"><text class="k-claro" x="206" y="92" font-size="30" font-weight="700">ha</text></g><g class="k-ha"><text class="k-claro" x="-14" y="108" font-size="25" font-weight="700">ha</text></g>`;

const ri = (entra) => moldura('ri', html`${PERNAS}<g class="k-corpo">${TRONCO}${FELIZ}${membro('M54 176Q50 206 88 204')}${membro('M186 176Q190 206 152 204')}</g>${LAGRIMAS}${RISADA}`, { entra });

export const RI = ri('cai');
export const RI_NO_LUGAR = ri('fica');
