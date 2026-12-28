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

/** O número muda nos botões. Tocar nele deixa escrever. */
const distancia = ({ metros }, unidade) => contador({
  nome: html`<label for="distancia">Distância</label>`, acao: 'anda-distancia', menos: 'Menos distância', mais: 'Mais distância',
  valor: html`<span class="com-unidade"><input id="distancia" data-in="distancia-da-atividade" inputmode="decimal" autocomplete="off" maxlength="6" value="${distanciaNoCampo(metros, unidade)}" placeholder="—">${unidade}</span>`,
});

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
