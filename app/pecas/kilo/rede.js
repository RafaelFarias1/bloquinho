// Balança na rede: a semana de deload.
import { html } from '../html.js';
import { OLHOS_FECHADOS, TRONCO, membro, moldura, traco } from './corpo.js';

const POSTES = html`<path class="k-poste" d="M-18 40V252"/><path class="k-poste" d="M258 40V252"/>`;
const PANO = html`<path class="k-pano" d="M-14 92Q22 196 120 206T254 92Q236 252 120 254T-14 92z"/><path class="k-borda" d="M-14 92Q22 196 120 206T254 92"/>`;

export const REDE = moldura('rede', html`<g class="k-balanca">${TRONCO}${OLHOS_FECHADOS}${traco('M104 174q16 14 32 0')}${membro('M56 160Q26 132 66 112')}${membro('M184 160Q214 132 174 112')}${PANO}</g>`, { fora: POSTES });
