// De chapéu de cozinheiro, vira o ovo na frigideira: a dieta da pessoa.
import { html } from '../html.js';
import { BRACO_PARADO, PERNAS, SORRISO, TRONCO, membro, moldura, olho, piscando } from './corpo.js';

const CHAPEU = html`<circle class="k-luz" cx="90" cy="40" r="23"/><circle class="k-luz" cx="120" cy="26" r="29"/><circle class="k-luz" cx="150" cy="40" r="23"/><path class="k-luz" d="M82 44h76l-5 40h-66z"/><path class="k-dobra-do-chapeu" d="M88 74q32 8 64 0"/>`;
const PANELA = html`<g class="k-panela">${membro('M186 172q16 12 24 0')}<path class="k-traco" d="M208 173h14" stroke-width="8"/><path class="k-frigideira" d="M212 168h54q-3 15 -16 15h-22q-13 0 -16 -15z"/></g>`;
const OVO = html`<g class="k-vira"><ellipse class="k-luz" cx="238" cy="166" rx="22" ry="7"/><ellipse class="k-gema" cx="238" cy="163" rx="9" ry="5"/></g>`;

export const COZINHA = moldura('cozinha', html`<g class="k-corpo">${PERNAS}${TRONCO}${CHAPEU}${piscando(html`${olho(102, 146)}${olho(146, 146)}`)}${SORRISO}${BRACO_PARADO}${PANELA}</g>${OVO}`);
