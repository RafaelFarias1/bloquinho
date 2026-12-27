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

/** feitos em tinta e faltando tracejados. animado: cada risco é traçado na hora. */
export function risquinhos(feitos, faltando = 0, semente = 1, animado = false) {
  const total = feitos + faltando;
  if (!total) return html`<svg class="t" viewBox="0 0 30 26" aria-hidden="true"></svg>`;
  const riscos = Array.from({ length: total }, (_, i) => {
    const d = risco(i, semente);
    if (i >= feitos) return html`<path class="g" pathLength="1" d="${d}"/>`;
    return animado ? html`<path class="s a" style="--d:${i * 70}ms" pathLength="1" d="${d}"/>` : html`<path class="s" pathLength="1" d="${d}"/>`;
  });
  return html`<svg class="t" viewBox="0 0 ${Math.max(30, Math.ceil(total / 5) * 30 - 4)} 26" aria-hidden="true">${riscos}</svg>`;
}
