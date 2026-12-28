// Pula corda, rindo.
import { html } from '../html.js';
import { FELIZ, PERNAS, TRONCO, membro, moldura } from './corpo.js';

const SOMBRA = html`<ellipse class="k-sombra" cx="120" cy="256" rx="50" ry="5"/>`;

const pulaCorda = (entra) => moldura('pula-corda', html`<g class="k-corpo">${PERNAS}${TRONCO}${FELIZ}${membro('M54 172Q30 170 20 182')}${membro('M186 172Q210 170 220 182')}</g>
  <g class="k-corda"><path d="M18 184Q120 332 222 184"/></g>`, { entra, fora: SOMBRA });

export const PULA_CORDA = pulaCorda('cai');
export const PULA_CORDA_NO_LUGAR = pulaCorda('fica');
