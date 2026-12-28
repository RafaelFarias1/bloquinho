// O plano da meta: quantos treinos por semana, até quando e quantas anilhas.
import { fogoDe, metaEscolhida } from '../../nucleo/fogo.js';
import { ateQuando, comecoDaNova, metaDe, nomeDoPrazo, nomeDoTipo } from '../../nucleo/meta-com-prazo.js';
import { balao } from '../../pecas/balao.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { contador } from '../../pecas/contador.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { APONTA } from '../../pecas/kilo/aponta.js';
import { topo } from '../../pecas/topo.js';

const linha = (cor, icone, texto) => html`<li><span class="${cor}">${icone}</span>${texto}</li>`;

/** É o número da tela do fogo. Subir o de uma semana já batida só vale no domingo. */
function treinosPorSemana(porSemana, deAgora) {
  return html`<div class="cartao plano-da-semana entra">${contador({ nome: 'Treinos por semana', acao: 'anda-meta', valor: html`<output>${porSemana}</output>`, menos: 'Menos treinos por semana', mais: 'Mais treinos por semana' })}
      ${porSemana === deAgora ? '' : html`<p>O número novo começa no domingo.</p>`}</div>`;
}

export function desenha({ caderno, tela, agora }) {
  const { tipo, semanas, semData, mudando } = tela, porSemana = metaEscolhida(caderno, agora);
  const comeco = mudando ? metaDe(caderno, agora).comeco : comecoDaNova(caderno, agora);
  return html`<section class="tela tela--plano${mudando ? ' is-mudando' : ''}">
    ${topo({ volta: mudando ? 'abre-meta' : 'troca-meta', texto: 'Voltar', lado: html`<span class="topo-meio">${nomeDoTipo(tipo)}, ${semData ? 'sem data' : nomeDoPrazo(semanas)}</span>` })}
    ${balao(mudando ? 'O que você quer mudar?' : 'Fiz seu plano. Dá pra mudar!')}${APONTA}
    ${treinosPorSemana(porSemana, fogoDe(caderno, agora).meta)}
    <ul class="cartao entra">
      ${linha('dos-treinos', ICONE.treino, semData ? 'Treinos até encher a barra' : `${porSemana * semanas} treinos ${ateQuando({ semData, comeco, semanas })}`)}
      ${linha('das-anilhas', ICONE.anilha, `${semanas} semanas, ${semanas} anilhas`)}
      ${linha('do-deload', ICONE.calendario, 'Deload a cada 6 semanas')}
    </ul>
    ${mudando ? html`<div class="lado-a-lado entra">${botaoLiso('troca-meta', 'Meta e prazo')}${botaoLiso('encerra-meta', 'Encerrar meta')}</div>` : ''}
    <div class="empurra entra">${botaoGrande('fecha-plano', 'Fechado!')}</div>
  </section>`;
}
