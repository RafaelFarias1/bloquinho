// Balança devagar e levanta os ombros: dia fraco, falhei antes e o que rolou.
import { html } from '../html.js';
import { PERNAS, TRONCO, membro, moldura, olho, piscando, traco } from './corpo.js';

const ROSTO = html`${piscando(html`${olho(98, 152)}${olho(142, 152)}`)}${traco('M108 178q12 8 24 0')}${traco('M88 134q10 -8 18 -6', 5)}${traco('M152 134q-10 -8 -18 -6', 5)}`;
const embala = (entra) => moldura('embala', html`${PERNAS}<g class="k-corpo">${TRONCO}${ROSTO}<g class="k-ombros">${membro('M54 168Q24 166 6 148')}${membro('M186 168Q216 166 234 148')}</g></g>`, { entra });

export const EMBALA = embala('cai');
export const EMBALA_ESPIANDO = embala('espia');
