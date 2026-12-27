// A etiqueta do progresso: "+5%", "−3%" ou "igual".
import { porcento } from '../nucleo/numeros.js';
import { direcao } from '../nucleo/progresso.js';
import { html } from './html.js';

export function etiqueta(parte, classe = '') {
  const sentido = direcao(parte);
  return html`<span class="delta delta--${sentido}${classe}">${sentido === 'keep' ? 'igual' : porcento(parte)}</span>`;
}
