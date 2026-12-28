// A lista das 4 refeições do dia: a resposta das anotadas, que abre de novo com um toque, e um botão nas que faltam.
import { REFEICOES, anotada, falaDaComida, resumoDaRefeicao } from '../../nucleo/comida.js';
import { balao } from '../../pecas/balao.js';
import { botaoGrande } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { SATISFEITO } from '../../pecas/kilo/satisfeito.js';
import { botaoDaDieta } from './botao-da-dieta.js';

const linha = ({ id, nome }, refeicao) => (refeicao
  ? html`<button class="refeicao is-anotada" data-a="abre-refeicao" data-v="${id}"><i>${ICONE.feito}</i><b>${nome}</b><span>${resumoDaRefeicao(refeicao)}</span></button>`
  : html`<div class="refeicao"><i></i><b>${nome}</b><button data-a="abre-refeicao" data-v="${id}" aria-label="Anotar: ${nome}">Anotar</button></div>`);

/** tela.anotou é a refeição que a pessoa acabou de anotar, se foi isso. */
export const doDia = ({ caderno, tela, ehOntem }) => html`${balao(falaDaComida(caderno, tela.dia, tela.anotou, ehOntem))}${SATISFEITO}
    <div class="cartao refeicoes-do-dia entra">${REFEICOES.map((refeicao) => linha(refeicao, anotada(caderno, tela.dia, refeicao.id)))}</div>
    ${botaoDaDieta(caderno)}
    <div class="empurra entra">${botaoGrande('volta-para-hoje', 'Pronto')}</div>`;
