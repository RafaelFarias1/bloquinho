// Alonga de um lado e depois do outro: o alongamento e o hábito do corpo.
import { html } from '../html.js';
import { PERNAS, SORRISO, TRONCO, membro, moldura, olho, piscando } from './corpo.js';

const alonga = (entra) => moldura('alonga', html`<g class="k-corpo">${PERNAS}${TRONCO}${piscando(html`${olho(98)}${olho(142)}`)}${SORRISO}${membro('M54 158Q20 84 92 34')}${membro('M188 176Q222 190 190 210')}</g>`, { entra });

export const ALONGA = alonga('cai');
export const ALONGA_NO_LUGAR = alonga('fica');
