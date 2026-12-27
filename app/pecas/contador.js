// O contador − 4 +. Cada toque manda o passo em data-d.
import { html } from './html.js';

/** i vai junto no toque quando há vários contadores iguais, um por série. */
export function contador({ acao, valor, menos, mais, passo = 1, i = null, id = null }) {
  const botao = (sinal, nome, d) => html`<button class="btn-round" data-a="${acao}"${i == null ? '' : html` data-i="${i}"`} data-d="${d}" aria-label="${nome}">${sinal}</button>`;
  return html`<div class="stepper">${botao('−', menos, -passo)}<output${id ? html` id="${id}"` : ''}>${valor}</output>${botao('+', mais, passo)}</div>`;
}
