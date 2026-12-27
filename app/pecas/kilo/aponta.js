// Aponta para o botão de baixo: Lista, preparo e folhas de baixo.
import { html } from '../html.js';
import { BRACO_PARADO, OLHOS_QUE_ANDAM, PERNAS, SORRISO, TRONCO, membro, moldura } from './corpo.js';

const aponta = (entra) => moldura('aponta', html`${PERNAS}<g class="k-corpo">${TRONCO}${OLHOS_QUE_ANDAM}${SORRISO}${BRACO_PARADO}<g class="k-aponta">${membro('M188 176q24 8 22 36')}</g></g>`, { entra });

export const APONTA = aponta('cai');
export const APONTA_ESPIANDO = aponta('espia');
