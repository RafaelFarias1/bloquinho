// A chave que liga e desliga.
import { html } from './html.js';

/** dados são os atributos que vão junto no toque, em html. */
export const chave = (acao, texto, ligada, { dados = '' } = {}) => html`<button class="chave" role="switch" aria-checked="${Boolean(ligada)}" data-a="${acao}"${dados}>${texto}<span><i></i></span></button>`;
