// Nada de óculos, com a água passando na frente: a natação.
import { html } from '../html.js';
import { TRONCO, membro, moldura, traco } from './corpo.js';

const OCULOS = html`${traco('M46 142Q120 122 194 142', 8)}<g class="k-lentes-de-nadar"><rect x="80" y="132" width="36" height="27" rx="12"/><rect x="124" y="132" width="36" height="27" rx="12"/></g>
  <path class="k-reflexo" d="M88 142q6 -5 12 -4"/><path class="k-reflexo" d="M132 142q6 -5 12 -4"/>`;
const onda = (y) => `M-50 ${y}${'q20 -11 40 0t40 0'.repeat(6)}V282H-50z`;
const AGUA = html`<clipPath id="agua"><rect x="-30" y="160" width="300" height="102" rx="26"/></clipPath>
  <g clip-path="url(#agua)"><g class="k-onda k-onda--de-tras"><path d="${onda(200)}"/></g><g class="k-onda"><path d="${onda(213)}"/></g></g>`;
const PINGOS = [[26, 172], [214, 172], [236, 180]].map(([x, y]) => html`<g class="k-pingo"><path class="k-gota" d="M${x} ${y}q-8.1 11.7 0 15.3q8.1 -3.6 0 -15.3z"/></g>`);

const nada = (entra) => moldura('nada', html`<g class="k-corpo"><g class="k-braco-do-nado">${membro('M196 176Q210 140 198 100')}</g><g class="k-braco-do-nado">${membro('M44 176Q30 140 42 100')}</g>
  <g transform="translate(0 24)">${TRONCO}${OCULOS}<circle class="k-tinta" cx="120" cy="182" r="9"/></g></g>${AGUA}${PINGOS}`, { entra });

export const NADA = nada('cai');
export const NADA_NO_LUGAR = nada('fica');
