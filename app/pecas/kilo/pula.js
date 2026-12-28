// Pula de braços para cima: o treino que progrediu e quem acordou novo.
import { html } from '../html.js';
import { TRONCO, membro, moldura, traco } from './corpo.js';

const CHAO = html`<g class="k-chao"><ellipse cx="120" cy="254" rx="62" ry="6"/></g>`;

const pula = (entra) => moldura('pula', html`<g class="k-corpo">${membro('M96 224l-14 22h-12')}${membro('M144 224l14 22h12')}${TRONCO}
  ${traco('M87 154q11 -16 22 0')}${traco('M131 154q11 -16 22 0')}<path class="k-tinta" d="M98 168h44q-2 26 -22 26t-22 -26z"/>
  <g class="k-vibra k-vibra--e">${membro('M54 160L20 104')}</g><g class="k-vibra k-vibra--d">${membro('M186 160L220 104')}</g></g>`, { entra, fora: CHAO });

export const PULA = pula('cai');
export const PULA_NO_LUGAR = pula('fica');
