// As setas que sobem e descem um exercício. O primeiro só desce, e o último só sobe.
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';

export function setas({ id, name }, { primeiro, ultimo }) {
  const seta = (d, nome, icone) => html`<button class="redondo redondo--fundo" data-a="move-exercicio" data-e="${id}" data-d="${d}" aria-label="${nome} ${name || 'exercício'}">${icone}</button>`;
  return html`${primeiro ? '' : seta(-1, 'Subir', ICONE.sobe)}${ultimo ? '' : seta(1, 'Descer', ICONE.desce)}`;
}
