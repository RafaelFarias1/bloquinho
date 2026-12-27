// O relógio do descanso e do cardio: um carimbo redondo com texto em volta e um anel que anda.
import { html } from '../../pecas/html.js';

const VOLTA = 2 * Math.PI * 84;
/** Quanto do anel some. parte vai de 0 (vazio) a 1 (cheio). */
export const deslocaAnel = (parte) => (VOLTA * (1 - parte)).toFixed(1);

function estrela(x) {
  const pontas = Array.from({ length: 10 }, (_, i) => {
    const angulo = -Math.PI / 2 + i * Math.PI / 5, raio = i % 2 ? 2.3 : 5.5;
    return `${(x + raio * Math.cos(angulo)).toFixed(1)} ${(100 + raio * Math.sin(angulo)).toFixed(1)}`;
  });
  return html`<path class="ring-star" d="M${pontas.join('L')}Z"/>`;
}

export function anel({ emCima, embaixo, parte }) {
  return html`<svg viewBox="0 0 200 200" aria-hidden="true">
      <defs><path id="anel-em-cima" d="M36 100a64 64 0 0 1 128 0"/><path id="anel-embaixo" d="M27 100a73 73 0 0 0 146 0"/></defs>
      <g class="ring"><circle class="ring-bg" cx="100" cy="100" r="84"/><circle class="ring-fg" id="ringFg" cx="100" cy="100" r="84" stroke-dasharray="${VOLTA.toFixed(1)}" style="stroke-dashoffset:${deslocaAnel(parte)}"/></g>
      <circle class="ring-in" cx="100" cy="100" r="56"/>
      <text class="ring-txt" text-anchor="middle"><textPath href="#anel-em-cima" startOffset="50%">${emCima.toUpperCase()}</textPath></text>
      <text class="ring-txt" text-anchor="middle"><textPath href="#anel-embaixo" startOffset="50%">${embaixo.toUpperCase()}</textPath></text>
      ${estrela(32)}${estrela(168)}
    </svg>`;
}
