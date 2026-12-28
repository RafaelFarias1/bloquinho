// Botões lado a lado, cada um com um Kilo, para a pessoa dizer como foi.
import { html } from './html.js';

/** opcoes é uma lista de [valor, nome, pose]. acao é o toque de cada uma, com a escolhida em data-v. marcada é o valor dela, ou null. */
export const respostas = (acao, opcoes, marcada) => html`<div class="respostas">${opcoes.map(([valor, nome, pose]) => html`<button data-a="${acao}" data-v="${valor}" aria-pressed="${valor === marcada}">${pose}${nome}</button>`)}</div>`;
