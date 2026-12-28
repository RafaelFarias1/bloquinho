// O fogo da semana: quantas semanas seguidas, os treinos desta e a meta. Com ele apagado, como acender.
import { emDeload } from '../../nucleo/deload.js';
import { treinoEmDestaque } from '../../nucleo/destaque.js';
import { faltaParaCrescer, fogoDe, metaEscolhida, tamanhoDoFogo } from '../../nucleo/fogo.js';
import { plural } from '../../nucleo/palavras.js';
import { balao } from '../../pecas/balao.js';
import { botaoLiso } from '../../pecas/botoes.js';
import { contador } from '../../pecas/contador.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { FORJA_APAGADA, forja } from '../../pecas/kilo/forja.js';
import { topo } from '../../pecas/topo.js';
import { treinarAgora } from '../../pecas/treinar-agora.js';

function quandoCresce(semanas) {
  const falta = faltaParaCrescer(semanas);
  return falta ? `Mais ${falta} e o fogo cresce.` : 'Esse é o maior fogo que existe.';
}

function treinosDaSemana({ treinos, meta }) {
  const bloco = (_, i) => html`<span class="${i < treinos ? 'is-feito' : ''}">${i < treinos ? ICONE.feito : ''}</span>`;
  return html`<div class="cartao treinos-da-semana entra"><p class="linha"><span>Treinos desta semana</span><span>${treinos} de ${meta}</span></p>
      <div aria-hidden="true">${Array.from({ length: meta }, bloco)}</div></div>`;
}

/** Subir a meta de uma semana já batida só vale no domingo, e a tela diz isso. */
function escolheMeta(meta, escolhida) {
  return html`<div class="cartao escolhe-meta entra">${contador({ nome: 'Treinos por semana', acao: 'anda-meta', valor: html`<output>${escolhida}</output>`, menos: 'Menos treinos por semana', mais: 'Mais treinos por semana' })}
      ${meta === escolhida ? '' : html`<p>A meta nova começa no domingo.</p>`}</div>`;
}

const aceso = ({ semanas }) => html`${forja(tamanhoDoFogo(semanas))}
    <div class="semanas-seguidas entra"><h1><b>${semanas}</b> ${semanas === 1 ? 'semana' : 'semanas'}</h1><p>${quandoCresce(semanas)}</p></div>`;

/** Quem nunca teve fogo vê o mesmo desenho, com um convite no lugar do recomeço. */
function apagado({ treinos, meta, recorde }) {
  const vezes = `${treinos ? 'mais ' : ''}${plural(meta - treinos, 'vez', 'vezes')}`;
  return html`${balao(recorde ? 'Esfriou. Bora bater ferro?' : 'Bora acender o fogo?')}${FORJA_APAGADA}
    ${recorde ? html`<h1 class="entra">O fogo volta do zero</h1>` : ''}
    <p class="como-acende entra">Treine ${vezes} nesta semana<br>e ele acende${recorde ? ' de novo' : ''}.</p>`;
}

export function desenha({ caderno, agora }) {
  const fogo = fogoDe(caderno, agora), treino = treinoEmDestaque(caderno), estaAceso = fogo.semanas > 0;
  return html`<section class="tela tela--fogo${estaAceso ? '' : ' is-apagado'}">
    ${topo({ volta: 'volta-para-hoje', texto: 'Treino', lado: fogo.recorde ? html`<span class="topo-meio">Recorde: ${fogo.recorde}</span>` : '' })}
    ${estaAceso ? aceso(fogo) : apagado(fogo)}
    ${estaAceso ? treinosDaSemana(fogo) : ''}
    ${escolheMeta(fogo.meta, metaEscolhida(caderno, agora))}
    ${emDeload(caderno, agora) ? botaoLiso('volta-ao-normal', 'Voltar ao treino normal', { classe: ' entra' }) : ''}
    <div class="empurra entra">${treinarAgora(treino, estaAceso ? 'Bora treinar' : 'Acender')}</div>
  </section>`;
}
