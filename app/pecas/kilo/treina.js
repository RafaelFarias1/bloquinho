// Levanta a barra e sua: fazendo a série e a meta Ficar forte.
import { html } from '../html.js';
import { PERNAS, TRONCO, membro, moldura, olho, piscando, traco } from './corpo.js';

const ESFORCO = html`${traco('M106 176h28')}${traco('M86 132l20 6', 5)}${traco('M154 132l-20 6', 5)}`;
const BARRA = html`<g class="k-barra"><rect class="k-ferro" x="-10" y="76" width="260" height="11" rx="5.5"/><rect class="k-anilha" x="-22" y="40" width="22" height="84" rx="8"/><rect class="k-anilha" x="240" y="40" width="22" height="84" rx="8"/></g>`;

const treina = (entra) => moldura('treina', html`${PERNAS}<g class="k-corpo">${TRONCO}${piscando(html`${olho(98)}${olho(142)}`)}${ESFORCO}
  <g class="k-bracos">${membro('M52 168L20 158L24 84')}${membro('M188 168L220 158L216 84')}</g>${BARRA}</g>
  <g class="k-suor"><path class="k-gota" d="M190 98q-9 13 0 17q9 -4 0 -17z"/></g>`, { entra });

export const TREINA = treina('cai');
export const TREINA_NO_LUGAR = treina('fica');
