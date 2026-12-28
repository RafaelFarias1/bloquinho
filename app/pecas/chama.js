// A chama do fogo. A cor muda com o tamanho dele: veja chama.css.
import { html } from './html.js';

/** As três camadas, de fora para dentro. */
export const CAMADAS = [
  html`<path class="c-fora" d="M0 -228C18 -184 72 -148 72 -86C72 -32 40 0 0 0S-72 -32 -72 -86C-72 -118 -54 -136 -42 -158C-38 -138 -28 -128 -18 -128C-22 -166 -16 -200 0 -228z"/>`,
  html`<path class="c-meio" d="M4 -144C12 -116 42 -100 42 -64C42 -30 24 -10 0 -10S-42 -30 -42 -62C-42 -86 -26 -96 -20 -112C-14 -102 -8 -98 -2 -98C-6 -116 -4 -130 4 -144z"/>`,
  html`<path class="c-dentro" d="M0 -76q24 24 22 44q-4 22 -22 22t-22 -22q0 -18 22 -44z"/>`,
];

/** A chama parada, do tamanho de um ícone. tamanho vai de 0 (apagada) a 6. */
export const chama = (tamanho) => html`<svg class="chama fogo-${tamanho}" viewBox="-76 -232 152 236" aria-hidden="true">${CAMADAS}</svg>`;
