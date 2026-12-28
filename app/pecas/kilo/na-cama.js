// Dorme na cama, de gorro, debaixo do cobertor: enquanto a pessoa dorme.
import { html } from '../html.js';
import { OLHOS_FECHADOS, TRONCO, membro, moldura, traco } from './corpo.js';

const TRAVESSEIRO = html`<rect class="k-travesseiro" x="8" y="92" width="224" height="104" rx="40"/>`;
const GORRO = html`<g class="k-gorro"><path class="k-pano-do-gorro" d="M74 96Q92 14 150 26Q206 36 214 92Q196 62 164 66Q168 84 166 98Q120 76 74 96z"/><circle class="k-luz" cx="214" cy="98" r="13"/></g><path class="k-barra-do-gorro" d="M74 98Q120 76 168 98"/>`;
const COBERTOR = html`<path class="k-cobertor" d="M-6 208Q30 184 70 192T150 192T246 206V250Q246 260 236 260H4Q-6 260 -6 250z"/><path class="k-dobra-do-cobertor" d="M-2 210Q30 187 70 195T150 195T242 209"/>`;
const SONO = html`<g class="k-sono"><text class="k-claro" x="216" y="70" font-size="30" font-weight="700">z</text></g><g class="k-sono"><text class="k-claro" x="236" y="44" font-size="42" font-weight="700">Z</text></g>`;

export const NA_CAMA = moldura('na-cama', html`<g class="k-corpo">${TRONCO}${GORRO}${OLHOS_FECHADOS}${traco('M110 176q10 8 20 0', 5)}</g>${COBERTOR}
  <g class="k-maos">${membro('M66 196q8 -14 22 -4')}${membro('M152 192q14 -10 22 4')}</g>${SONO}`, { fora: TRAVESSEIRO });
