// Boia de barriga na água, dentro da boia: a tela da água.
import { html } from '../html.js';
import { FELIZ, TRONCO, membro, moldura } from './corpo.js';

const LISTRAS = ['M24 208Q34 218 52 223L62 206Q50 202 44 196z', 'M188 223Q206 218 216 208L196 196Q190 202 178 206z', 'M106 230Q120 231 134 230L130 212Q120 213 110 212z'];

export const BOIA = moldura('boia', html`<g class="k-corpo">${TRONCO}${FELIZ}<path class="k-luz" d="M20 198A100 32 0 0 0 220 198L196 194Q186 212 120 212T44 194z"/>
  ${LISTRAS.map((d) => html`<path class="k-listra" d="${d}"/>`)}${membro('M54 172Q26 172 20 190')}${membro('M186 172Q214 172 220 190')}</g>`);
