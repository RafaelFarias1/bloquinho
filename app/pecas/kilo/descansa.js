// Enche o peito e sopra o ar: descanso e cardio.
import { html } from '../html.js';
import { BRACOS_NA_CINTURA, OLHOS_FECHADOS, PERNAS, TRONCO, moldura } from './corpo.js';

const SOPRO = html`<g class="k-ar"><circle class="k-claro" cx="200" cy="176" r="6"/></g><g class="k-ar"><circle class="k-claro" cx="212" cy="186" r="4.5"/></g><g class="k-ar"><circle class="k-claro" cx="206" cy="166" r="4"/></g>`;

export const DESCANSA = moldura('descansa', html`${PERNAS}<g class="k-corpo">${TRONCO}${OLHOS_FECHADOS}<g class="k-sopra"><ellipse class="k-tinta" cx="120" cy="177" rx="8" ry="10"/></g>${BRACOS_NA_CINTURA}</g>${SOPRO}`);
