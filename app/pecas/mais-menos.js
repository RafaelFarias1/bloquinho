// O número grande com um botão de cada lado. Cada toque manda o passo em data-d.
import { html } from './html.js';
import { ICONE } from './icones.js';

/** i diz qual série muda. menos e mais são os nomes dos botões para quem ouve a tela. */
export function maisMenos({ acao, valor, i = null, menos, mais }) {
  const botao = (d, nome, icone) => html`<button class="redondo" data-a="${acao}"${i == null ? '' : html` data-i="${i}"`} data-d="${d}" aria-label="${nome}">${icone}</button>`;
  return html`<div class="mais-menos">${botao(-1, menos, ICONE.tira)}<output>${valor}</output>${botao(1, mais, ICONE.poe)}</div>`;
}
