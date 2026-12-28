// Os papéis que caem por trás do Kilo, na festa da semana e na meta batida.
import { html } from './html.js';

// x, y, largura, altura, cor, quanto demora e quando começa
const PAPEIS = [
  [38, 150, 11, 16, 'botao', 3.1, 0], [92, 110, 9, 14, 'outra', 2.7, -0.8], [150, 140, 10, 15, 'papel-rosa', 3.4, -1.6],
  [214, 100, 11, 16, 'feito', 2.9, -0.4], [276, 130, 9, 14, 'botao', 3.2, -2.1], [334, 150, 11, 16, 'papel-lilas', 2.8, -1.2],
];
/** A tela que os usa leva a classe com-papeis. */
export const CAEM_PAPEIS = html`<div class="papeis" aria-hidden="true">${PAPEIS.map(([x, y, largura, altura, cor, dura, comeca]) => html`<i style="left:${x}px;top:${y}px;width:${largura}px;height:${altura}px;background:var(--${cor});animation-duration:${dura}s;animation-delay:${comeca}s"></i>`)}</div>`;
