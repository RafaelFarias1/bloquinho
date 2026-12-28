// Os óculos escuros caem no rosto, e ele balança de polegar para cima: o tema Noite.
import { html } from '../html.js';
import { BRACO_COM_POLEGAR, BRACO_PARADO, PERNAS, TRONCO, moldura, olho, traco } from './corpo.js';

const OLHOS = html`<g class="k-some">${olho(98, 146)}${olho(142, 146)}</g>`;
const LENTES = html`<g class="k-oculos"><path class="k-tinta" d="M78 138h38q3 0 3 4q0 24 -20 24t-23 -23q0 -5 2 -5z"/><path class="k-tinta" d="M124 138h38q3 0 3 4q0 24 -20 24t-23 -23q0 -5 2 -5z"/>
  ${traco('M66 140h108', 7)}<path class="k-reflexo" d="M86 146l9 9M132 146l9 9"/></g>`;
const BRILHO = html`<g class="k-brilha"><path class="k-luz" d="M176 107l4 11l11 4l-11 4l-4 11l-4 -11l-11 -4l11 -4z"/></g>`;

export const DE_OCULOS = moldura('oculos', html`<g class="k-corpo">${PERNAS}${TRONCO}${OLHOS}${LENTES}${traco('M104 178q20 12 34 -6')}${BRACO_PARADO}${BRACO_COM_POLEGAR}</g>${BRILHO}`, { entra: 'fica' });
