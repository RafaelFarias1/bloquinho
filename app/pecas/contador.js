// O contador − 4 +. Cada toque manda o passo em data-d.
import { html } from './html.js';

export function contador({ acao, valor, menos, mais, passo = 1, id = null }) {
  const botao = (sinal, nome, d) => html`<button class="btn-round" data-a="${acao}" data-d="${d}" aria-label="${nome}">${sinal}</button>`;
  return html`<div class="stepper">${botao('−', menos, -passo)}<output${id ? html` id="${id}"` : ''}>${valor}</output>${botao('+', mais, passo)}</div>`;
}
