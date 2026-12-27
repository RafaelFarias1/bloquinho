// Dá oi com o braço: Hoje e Primeiro dia.
import { html } from '../html.js';
import { BRACO_PARADO, OLHOS_QUE_ANDAM, PERNAS, SORRISO, TRONCO, membro, moldura } from './corpo.js';

export const ACENA = moldura('acena', html`${PERNAS}<g class="k-corpo">${TRONCO}${OLHOS_QUE_ANDAM}${SORRISO}${BRACO_PARADO}<g class="k-acena">${membro('M186 168q28 -16 26 -50')}</g></g>`);
