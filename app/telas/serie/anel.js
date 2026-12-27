// O relógio do descanso e do cardio: o anel que anda, com o Kilo respirando dentro.
import { html } from '../../pecas/html.js';
import { DESCANSA } from '../../pecas/kilo/descansa.js';

const VOLTA = 942.5, FOLGA = 40;
/** O pedaço pintado do anel. parte vai de 0 (vazio) a 1 (cheio). */
export const arcoDoAnel = (parte) => `${(VOLTA * parte).toFixed(1)} ${VOLTA + FOLGA}`;

export const anel = ({ parte, tempo, nome, classe = '' }) => html`<div class="anel${classe}" id="anel">
    <svg viewBox="0 0 326 326" aria-hidden="true"><circle class="anel-trilho" cx="163" cy="163" r="150"/><circle class="anel-arco" id="arco" cx="163" cy="163" r="150" transform="rotate(-90 163 163)" style="stroke-dasharray:${arcoDoAnel(parte)}"/></svg>
    ${DESCANSA}<span class="anel-tempo" id="tempo" role="timer" aria-label="${nome}">${tempo}</span>
  </div>`;
