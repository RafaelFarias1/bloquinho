// Dorme até o fim do dia: treino feito.
import { html } from '../html.js';
import { BRACOS_NA_CINTURA, OLHOS_FECHADOS, PERNAS, TRONCO, moldura, traco } from './corpo.js';

const SONO = html`<g class="k-sono"><text class="k-claro" x="200" y="104" font-size="34" font-weight="700">z</text></g><g class="k-sono"><text class="k-claro" x="222" y="74" font-size="46" font-weight="700">Z</text></g>`;

export const DORME = moldura('dorme', html`${PERNAS}<g class="k-corpo">${TRONCO}${OLHOS_FECHADOS}${traco('M110 174q10 8 20 0', 5)}${BRACOS_NA_CINTURA}</g>${SONO}`);
