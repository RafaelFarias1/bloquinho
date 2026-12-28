// A chave que liga e desliga.
import { html } from './html.js';

/** dados são os atributos que vão junto no toque, em html. Com menor, ela serve em cima de um cartão. */
export const chave = (acao, texto, ligada, { dados = '', menor = false } = {}) => html`<button class="chave${menor ? ' chave--menor' : ''}" role="switch" aria-checked="${Boolean(ligada)}" data-a="${acao}"${dados}>${texto}<span><i></i></span></button>`;
