// O balão com o que o Kilo diz.
import { html } from './html.js';

export const balao = (texto) => html`<p class="balao${String(texto).length > 60 ? ' balao--longo' : ''}">${texto}<svg width="30" height="18" viewBox="0 0 30 18" aria-hidden="true"><path d="M0 0h30L13 18z"/></svg></p>`;
