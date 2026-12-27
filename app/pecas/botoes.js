// Os botões do Kilo. Cada tela tem um botão grande só, e os outros são lisos.
import { html } from './html.js';

/** dados são os atributos que vão junto no toque, em html. */
export const botaoGrande = (acao, texto, { dados = '', classe = '' } = {}) => html`<button class="botao${classe}" data-a="${acao}"${dados}>${texto}</button>`;

export const botaoLiso = (acao, texto, { dados = '', classe = '' } = {}) => html`<button class="liso${classe}" data-a="${acao}"${dados}>${texto}</button>`;
