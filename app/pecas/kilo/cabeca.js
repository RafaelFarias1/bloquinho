// Só o corpo, pequeno, ao lado do nome.
import { html } from '../html.js';
import { OLHOS_QUE_ANDAM, SORRISO, TRONCO } from './corpo.js';

export const CABECA = html`<svg class="kilo kilo--cabeca" viewBox="30 8 180 232" aria-hidden="true">${TRONCO}${OLHOS_QUE_ANDAM}${SORRISO}</svg>`;
