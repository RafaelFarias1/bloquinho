// Antes de começar: escolher a carga na primeira vez, ou ver a meta do cardio.
import { planoDeHoje } from '../../nucleo/plano.js';
import { balao } from '../../pecas/balao.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { APONTA } from '../../pecas/kilo/aponta.js';
import { escolheCarga } from './carga.js';

export function preparo({ caderno, serie, exercicio, cfg }) {
  const { antes, hoje } = planoDeHoje(caderno, exercicio, serie.leve);
  const escolha = cfg.mode === 'time' ? html`<div class="cartao numero entra"><b>${cfg.goal}</b><span>min</span></div>`
    : html`<div class="cartao entra">${escolheCarga({ carga: serie.load, nome: 'Carga de hoje' })}</div>`;
  return html`<h1 class="exercicio-da-vez entra">${exercicio.name || 'Exercício'}</h1>
    ${balao(`${antes}${hoje ? ` ${hoje}` : ''}`)}${APONTA}
    ${escolha}
    <div class="empurra pilha entra">${botaoGrande('comeca-serie', 'Começar', { classe: ' botao--alto' })}${botaoLiso('so-anotar', 'Só anotar')}</div>`;
}
