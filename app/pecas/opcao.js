// Um botão que se marca. Com uma, só um da lista fica marcado por vez.
import { html } from './html.js';

export const opcao = (acao, texto, marcada, { dados = '', uma = false } = {}) => html`<button class="marca-opcao" data-a="${acao}"${dados} ${uma ? html`role="radio" aria-checked` : html`aria-pressed`}="${Boolean(marcada)}">${texto}</button>`;
