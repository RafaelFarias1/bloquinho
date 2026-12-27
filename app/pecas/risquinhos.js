// Risquinhos de contagem, de cinco em cinco, feitos à mão.
import { html } from './html.js';
import { sorteia } from './sorteio.js';

function risco(i, semente) {
  const grupo = Math.floor(i / 5) * 30, lugar = i % 5;
  const treme = (k) => sorteia(semente * 31 + i * 7 + k) * 2 - 1;
  if (lugar === 4) return `M${grupo + 0.5} ${(18 + treme(5)).toFixed(1)}L${grupo + 25.5} ${(7 + treme(6)).toFixed(1)}`;
  const x = 4 + grupo + lugar * 6.2;
  return `M${(x + treme(1) * 0.8).toFixed(1)} ${(3.5 + treme(2)).toFixed(1)}L${(x + treme(3) * 1.4).toFixed(1)} ${(22.5 + treme(4)).toFixed(1)}`;
}

/** semente muda o jeito da mão. */
export function risquinhos(quantos, semente = 1) {
  const riscos = Array.from({ length: quantos }, (_, i) => html`<path pathLength="1" d="${risco(i, semente)}"/>`);
  return html`<svg class="t" viewBox="0 0 ${Math.max(30, Math.ceil(quantos / 5) * 30 - 4)} 26" aria-hidden="true">${riscos}</svg>`;
}
