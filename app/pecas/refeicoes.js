// As 4 refeições lado a lado, com uma escolhida.
import { REFEICOES } from '../nucleo/comida.js';
import { html } from './html.js';

/** acao é o toque de cada uma, com o id em data-v. */
export const refeicoes = (acao, escolhida) => html`<div class="refeicoes entra" role="group" aria-label="Refeição">${REFEICOES.map(({ id, nome }) => html`<button data-a="${acao}" data-v="${id}" aria-pressed="${id === escolhida}">${nome}</button>`)}</div>`;
