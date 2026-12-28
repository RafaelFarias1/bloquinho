// Murcho, de língua para fora, sonha com uma gota: tarde e com poucos copos, e quem acordou moído.
import { html } from '../html.js';
import { PERNAS, TRONCO, membro, moldura, traco } from './corpo.js';

const OLHOS = html`<circle class="k-tinta" cx="98" cy="152" r="9"/><path class="k-pele" d="M85 152V138H111V152z"/>${traco('M87 151h22', 5)}
  <circle class="k-tinta" cx="142" cy="152" r="9"/><path class="k-pele" d="M129 152V138H155V152z"/>${traco('M131 151h22', 5)}`;
const SONHO = html`<g class="k-pensa"><circle cx="224" cy="58" r="32"/><circle cx="204" cy="98" r="7"/><circle cx="196" cy="114" r="4"/><path class="k-gota" d="M224 38q-18.9 27.3 0 35.7q18.9 -8.4 0 -35.7z"/></g>`;

const sede = (entra) => moldura('sede', html`${PERNAS}<g class="k-corpo">${TRONCO}${OLHOS}${traco('M102 174h36')}<g class="k-ofega"><path class="k-lingua" d="M111 174h20v12a10 10 0 0 1 -20 0z"/></g>
  ${membro('M54 178q-20 20 -14 50')}${membro('M186 178q20 20 14 50')}<g class="k-suor"><path class="k-gota" d="M66 112q-9 13 0 17q9 -4 0 -17z"/></g></g>${SONHO}`, { entra });

export const SEDE = sede('cai');
export const SEDE_NO_LUGAR = sede('fica');
