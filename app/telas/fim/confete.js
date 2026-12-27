// O confete do treino que progrediu.
import { html } from '../../pecas/html.js';

// x, y, largura, altura, giro, cor, quanto demora e quando começa
const PAPEIS = [
  [40, 60, 10, 20, 20, 'botao', 2.6, 0], [92, 28, 12, 12, 40, 'feito', 2.95, 2.39], [226, 24, 10, 20, 15, 'kilo', 3.3, 1.78], [300, 56, 12, 12, 30, 'botao', 3.65, 1.17],
  [348, 104, 9, 18, -20, 'feito', 4, 0.56], [30, 150, 12, 12, 10, 'kilo', 2.6, 2.95], [60, 222, 9, 18, 35, 'feito', 2.95, 2.34], [338, 196, 10, 20, 25, 'texto', 3.3, 1.73],
  [318, 262, 12, 12, 50, 'kilo', 3.65, 1.12], [24, 290, 10, 18, -15, 'botao', 4, 0.51], [140, 90, 10, 18, 10, 'feito', 2.6, 2.9], [262, 150, 11, 11, 40, 'texto', 2.95, 2.29],
  [110, 180, 10, 18, 60, 'botao', 3.3, 1.68], [200, 60, 11, 11, 0, 'kilo', 3.65, 1.07],
];

export const CONFETE = html`<svg class="confete" viewBox="0 0 390 400" aria-hidden="true">${PAPEIS.map(([x, y, largura, altura, giro, cor, dura, comeca]) => html`<g style="animation-duration:${dura}s;animation-delay:${comeca}s;transform-origin:${x}px ${y}px"><rect x="${x}" y="${y}" width="${largura}" height="${altura}" rx="3" transform="rotate(${giro} ${x} ${y})" style="fill:var(--${cor})"/></g>`)}</svg>`;
