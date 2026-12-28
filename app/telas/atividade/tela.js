// Uma atividade para anotar ou corrigir: o tempo e, quando faz sentido, a distância e o esforço.
import { ESFORCOS, temEsforco } from '../../nucleo/atividades.js';
import { chaveDoDia, hojeOuODia } from '../../nucleo/datas.js';
import { distanciaNoCampo, unidadeDaDistancia } from '../../nucleo/distancia.js';
import { botaoLiso } from '../../pecas/botoes.js';
import { contador } from '../../pecas/contador.js';
import { html } from '../../pecas/html.js';
import { opcao } from '../../pecas/opcao.js';
import { kiloDaTela } from '../../pecas/pose-da-atividade.js';
import { topo } from '../../pecas/topo.js';
import { anotar, tempo } from './tempo.js';

/** O campo tem o tamanho do que está escrito, para o número e a unidade ficarem juntos no meio. Vazio, cabe o traço. */
export const larguraDoCampo = (escrito) => `calc(${escrito.length || 2}ch + 4px)`;

/** O número muda nos botões. Tocar nele ou na unidade deixa escrever. */
function distancia({ metros }, unidade) {
  const escrito = distanciaNoCampo(metros, unidade);
  return contador({
    nome: html`<label for="distancia">Distância</label>`, acao: 'anda-distancia', menos: 'Menos distância', mais: 'Mais distância',
    valor: html`<label class="com-unidade"><input id="distancia" style="width:${larguraDoCampo(escrito)}" data-in="distancia-da-atividade" inputmode="decimal" autocomplete="off" maxlength="6" value="${escrito}" placeholder="—">${unidade}</label>`,
  });
}

const comoFoi = ({ esforco }) => html`<div class="entra"><p class="rotulo" id="esforco">Como foi?</p>
      <div class="lado-a-lado" role="group" aria-labelledby="esforco">${ESFORCOS.map(([valor, nome]) => opcao('esforco', nome, esforco === valor, { dados: html` data-v="${valor}"` }))}</div></div>`;

export function desenha({ tela: { ficha }, agora }) {
  const { atividade, sid, dia, nota } = ficha, unidade = unidadeDaDistancia(atividade);
  return html`<section class="tela tela--atividade">
    ${topo({ volta: 'sai-da-atividade', texto: 'Voltar', lado: html`<span class="topo-meio">${hojeOuODia(dia, chaveDoDia(agora))}</span>` })}
    ${kiloDaTela(atividade)}
    <h1 class="entra">${atividade || 'Atividade'}</h1>
    <div class="cartao quanto-fez entra">${tempo(ficha)}${unidade ? distancia(ficha, unidade) : ''}</div>
    ${temEsforco(atividade) ? comoFoi(ficha) : ''}
    <input id="fNote" class="campo entra" data-in="nota-da-atividade" value="${nota}" placeholder="Nota, se quiser" autocomplete="off" maxlength="600" aria-label="Nota">
    ${sid ? botaoLiso('troca-de-atividade', 'Trocar a atividade', { classe: ' entra' }) : ''}
    <div class="empurra entra">${anotar(ficha, ' botao--alto')}</div>
  </section>`;
}
