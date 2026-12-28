// Passa a mão na barriga, com dois corações: a refeição anotada e o "Caprichei".
import { html } from '../html.js';
import { OLHOS_FECHADOS, PERNAS, TRONCO, membro, moldura, traco } from './corpo.js';

const BOCA = html`${traco('M100 170q20 22 40 0')}<path class="k-lingua" d="M124 180q14 -4 13 -10q8 8 1 13t-14 -3z"/>`;
const CORACOES = html`<path class="k-coracao k-sobe" d="M208 106.35C189.6 93.7 197.65 81.05 208 90.25C218.35 81.05 226.4 93.7 208 106.35z"/><path class="k-coracao k-sobe" d="M34 111.65C20.4 102.3 26.35 92.95 34 99.75C41.65 92.95 47.6 102.3 34 111.65z"/>`;

const satisfeito = (entra) => moldura('satisfeito', html`<g class="k-corpo">${PERNAS}${TRONCO}${OLHOS_FECHADOS}${BOCA}<path class="k-barriga" d="M100 214q20 8 40 0"/>
  ${membro('M54 174Q50 206 82 208')}<g class="k-esfrega">${membro('M186 174Q192 206 150 206')}</g></g>${CORACOES}`, { entra });

export const SATISFEITO = satisfeito('cai');
export const SATISFEITO_NO_LUGAR = satisfeito('fica');
