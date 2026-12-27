// Uma linha com o nome, o número e os botões de menos e mais. Cada toque manda -1 ou 1 em data-d.
import { html } from './html.js';
import { ICONE } from './icones.js';

/** menos e mais são os nomes dos botões para quem ouve a tela. valor é um texto, ou o campo de escrever o número. */
export function contador({ nome, acao, valor, menos, mais, dados = '' }) {
  const botao = (d, rotulo, icone) => html`<button class="redondo redondo--fundo" data-a="${acao}"${dados} data-d="${d}" aria-label="${rotulo}">${icone}</button>`;
  return html`<div class="linha contador"><span>${nome}</span><span>${botao(-1, menos, ICONE.tira)}${valor}${botao(1, mais, ICONE.poe)}</span></div>`;
}
