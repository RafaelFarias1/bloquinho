// O que cada cor quer dizer, no calendário e no gráfico. cores é uma lista de [resultado, nome].
import { html } from './html.js';

export const legenda = (cores) => html`<p class="legenda">${cores.map(([resultado, nome]) => html`<span class="cor-${resultado}"><i></i>${nome}</span>`)}</p>`;
