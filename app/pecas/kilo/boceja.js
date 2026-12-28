// Boceja, se estica e tapa a boca: perto da hora de deitar.
import { html } from '../html.js';
import { BRACO_PARADO, PERNAS, TRONCO, membro, moldura, traco } from './corpo.js';

const BOCA = html`<g class="k-bocejo"><ellipse class="k-tinta" cx="120" cy="184" rx="17" ry="21"/><ellipse class="k-lingua" cx="120" cy="196" rx="10" ry="7"/></g>`;
const MAO = html`<g class="k-tapa">${membro('M188 176Q196 206 158 200')}<circle class="k-punho" cx="156" cy="199" r="11"/></g>`;
const LAGRIMA = html`<g class="k-lagrima"><path class="k-gota" d="M158 150q-7.2 10.4 0 13.6q7.2 -3.2 0 -13.6z"/></g>`;

const boceja = (entra) => moldura('boceja', html`${PERNAS}<g class="k-corpo">${TRONCO}${traco('M86 152q12 -10 24 0', 5)}${traco('M130 152q12 -10 24 0', 5)}${BOCA}
  ${BRACO_PARADO}<g class="k-solta">${membro('M188 172q24 8 28 30')}</g>${MAO}${LAGRIMA}</g>`, { entra });

export const BOCEJA = boceja('cai');
export const BOCEJA_ESPIANDO = boceja('espia');
