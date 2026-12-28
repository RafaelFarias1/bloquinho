// O alto da semana e do mês: o nome no meio e os botões que levam para antes e para depois.
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';

/** acao é o toque dos dois botões, com -1 ou 1 em data-d. O nome comprido fica com a letra menor. */
export function alto({ acao, titulo, antes, depois, comprido = false }) {
  const muda = (d, rotulo, icone) => html`<button class="redondo redondo--fundo" data-a="${acao}" data-d="${d}" aria-label="${rotulo}">${icone}</button>`;
  return html`<header class="topo entra">${muda(-1, antes, ICONE.volta)}<h1 class="nome-do-periodo${comprido ? ' nome-do-periodo--comprido' : ''}">${titulo}</h1>${muda(1, depois, ICONE.segue)}</header>`;
}
