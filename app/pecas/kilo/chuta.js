// Faz embaixadinha, com os olhos na bola: o futebol.
import { html } from '../html.js';
import { TRONCO, membro, moldura, olho, piscando, traco } from './corpo.js';

const BOLA = html`<g class="k-quica"><circle class="k-bola" cx="214" cy="228" r="20"/><path class="k-tinta" d="M214 219l9 6.500l-3.500 10.500h-11l-3.500 -10.500z"/>${traco('M214 219V210M223 226l8 -4M219 236l5 8M209 236l-5 8M205 226l-8 -4', 3)}</g>`;

const chuta = (entra) => moldura('chuta', html`${membro('M96 222v26h-12')}<g class="k-chute">${membro('M144 220L172 244h16')}</g>
  <g class="k-corpo">${TRONCO}<g class="k-segue-a-bola">${piscando(html`${olho(98)}${olho(142)}`)}</g>${traco('M104 172q16 14 32 0')}${membro('M52 168Q26 158 14 138')}${membro('M188 172Q214 182 230 172')}</g>${BOLA}`, { entra });

export const CHUTA = chuta('cai');
export const CHUTA_NO_LUGAR = chuta('fica');
