// Ergue o troféu e brilha: o dia completo.
import { html } from '../html.js';
import { BRACO_PARADO, FELIZ, PERNAS, TRONCO, membro, moldura } from './corpo.js';

const TROFEU = html`<path class="k-asa-do-trofeu" d="M192 40q-20 0 -14 18t20 12M236 40q20 0 14 18t-20 12"/><path class="k-trofeu" d="M189 32h50q0 44 -20 48v10h12v10h-34v-10h12v-10q-20 -4 -20 -48z"/>
  <path class="k-luz" d="M214 40.25l3.4 9.35l9.35 3.4l-9.35 3.4l-3.4 9.35l-3.4 -9.35l-9.35 -3.4l9.35 -3.4z"/>`;
const BRILHOS = ['M164 20.5l3.6 9.9l9.9 3.6l-9.9 3.6l-3.6 9.9l-3.6 -9.9l-9.9 -3.6l9.9 -3.6z', 'M262 100.0l3.2 8.8l8.8 3.2l-8.8 3.2l-3.2 8.8l-3.2 -8.8l-8.8 -3.2l8.8 -3.2z', 'M30 77l4 11l11 4l-11 4l-4 11l-4 -11l-11 -4l11 -4z'];

export const ORGULHO = moldura('orgulho', html`<g class="k-corpo">${PERNAS}${TRONCO}${FELIZ}${BRACO_PARADO}<g class="k-ergue">${TROFEU}${membro('M188 168Q216 146 214 106')}<circle class="k-punho" cx="214" cy="102" r="11"/></g></g>
  ${BRILHOS.map((d) => html`<g class="k-brilha"><path class="k-claro" d="${d}"/></g>`)}`);
