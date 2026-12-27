// Quanto mudou da vez passada para esta: "+5%", "−3%", "igual" ou "1ª vez".
import { porcento } from '../nucleo/numeros.js';
import { direcao } from '../nucleo/progresso.js';
import { html } from './html.js';

/** parte é null se não tem com o que comparar. */
export function quanto(parte) {
  if (parte == null) return html`<b class="quanto">1ª vez</b>`;
  const sentido = direcao(parte);
  return html`<b class="quanto quanto--${sentido}">${sentido === 'keep' ? 'igual' : porcento(parte)}</b>`;
}
