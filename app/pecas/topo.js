// O alto das telas de dentro: voltar, o que vai no meio e um botão do outro lado.
import { botaoLiso } from './botoes.js';
import { html } from './html.js';
import { ICONE } from './icones.js';

/** Puxar da beirada toca no botão que tem data-volta. dados são os atributos que vão junto no toque de voltar, em html. */
export const topo = ({ volta, texto, meio = '', lado = '', dados = '' }) => html`<header class="topo">
    ${botaoLiso(volta, html`${ICONE.volta}${texto}`, { dados: html` data-volta${dados}`, classe: ' liso--topo' })}${meio ? html`<span class="topo-meio">${meio}</span>` : ''}${lado}
  </header>`;
