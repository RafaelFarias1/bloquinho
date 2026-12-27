// O lápis que acompanha o que a pessoa escreve num campo.
import { html } from './html.js';
import { LAPIS } from './lapis.js';
import { menosMovimento, repete } from './movimento.js';

export const CANETA = html`<span class="field-pen" aria-hidden="true"><svg viewBox="-3 -52 42 54">${LAPIS}</svg></span>`;

let regua = null;
function larguraDoTexto(campo, estilo) {
  regua ??= document.createElement('canvas').getContext('2d');
  regua.font = `${estilo.fontStyle} ${estilo.fontWeight} ${estilo.fontSize} ${estilo.fontFamily}`;
  return regua.measureText(campo.value || '').width;
}

/** Põe o lápis no fim do que está escrito. Com rabisca, ele balança como quem escreve. */
export function segueEscrita(campo, rabisca) {
  const caneta = campo.closest('.field-wrap')?.querySelector('.field-pen');
  if (!caneta) return;
  const estilo = getComputedStyle(campo);
  const x = Math.min(larguraDoTexto(campo, estilo) + (parseFloat(estilo.paddingLeft) || 0), campo.clientWidth - 8);
  caneta.style.setProperty('--x', `${Math.max(0, x)}px`);
  if (rabisca && !menosMovimento()) repete(caneta, 'scribble');
}
