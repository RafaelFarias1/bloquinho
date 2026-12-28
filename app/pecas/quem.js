// O alto da aba Conta e da tela de dentro dela: o rosto do Kilo, o título e uma linha.
import { html } from './html.js';
import { CABECA } from './kilo/cabeca.js';

export const quem = (titulo, linha) => html`<header class="quem entra"><span>${CABECA}</span><div><h1>${titulo}</h1><p>${linha}</p></div></header>`;
