// Mostra os braços e brilha: a meta Ganhar corpo e a tela Hoje com tudo em ordem.
import { html } from '../html.js';
import { FELIZ, PERNAS, TRONCO, membro, moldura } from './corpo.js';

const BRACO = html`${membro('M54 170L18 160L30 122')}<circle class="k-punho" cx="32" cy="141" r="13"/><circle class="k-punho" cx="31" cy="117" r="11"/>`;
const BRILHOS = ['M214 56.0l4.8 13.2l13.2 4.8l-13.2 4.8l-4.8 13.2l-4.8 -13.2l-13.2 -4.8l13.2 -4.8z', 'M20 65l4 11l11 4l-11 4l-4 11l-4 -11l-11 -4l11 -4z',
  'M246 138.0l3.2 8.8l8.8 3.2l-8.8 3.2l-3.2 8.8l-3.2 -8.8l-8.8 -3.2l8.8 -3.2z', 'M-10 128.0l3.2 8.8l8.8 3.2l-8.8 3.2l-3.2 8.8l-3.2 -8.8l-8.8 -3.2l8.8 -3.2z'];

const exibe = (entra) => moldura('exibe', html`${PERNAS}<g class="k-corpo">${TRONCO}${FELIZ}${BRACO}<g transform="translate(240 0) scale(-1 1)">${BRACO}</g></g>
  ${BRILHOS.map((d) => html`<g class="k-brilha"><path class="k-anilha" d="${d}"/></g>`)}`, { entra });

export const EXIBE = exibe('fica');
export const EXIBE_CAINDO = exibe('cai');
