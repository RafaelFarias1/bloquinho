// Dá oi com o braço: Hoje, Primeiro dia, Entrar, a folha de pôr na tela do celular e o tema Floresta.
import { html } from '../html.js';
import { BRACO_PARADO, OLHOS_QUE_ANDAM, PERNAS, SORRISO, TRONCO, membro, moldura } from './corpo.js';

const acena = (entra) => moldura('acena', html`${PERNAS}<g class="k-corpo">${TRONCO}${OLHOS_QUE_ANDAM}${SORRISO}${BRACO_PARADO}<g class="k-acena">${membro('M186 168q28 -16 26 -50')}</g></g>`, { entra });

export const ACENA = acena('cai');
export const ACENA_ESPIANDO = acena('espia');
export const ACENA_NO_LUGAR = acena('fica');
