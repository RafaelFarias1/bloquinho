// O plano da meta: os números da semana, um por linha. O tipo e o prazo se escolhem na tela de antes.
import { metaDaAgua } from '../../nucleo/agua.js';
import { assuntosLigados } from '../../nucleo/assuntos.js';
import { chaveDoDia } from '../../nucleo/datas.js';
import { diasDeDieta, segueDieta } from '../../nucleo/dieta.js';
import { fogoDe, metaEscolhida } from '../../nucleo/fogo.js';
import { duracao, metaDoSono } from '../../nucleo/hora-de-dormir.js';
import { nomeDoPrazo, nomeDoTipo } from '../../nucleo/meta-com-prazo.js';
import { plural } from '../../nucleo/palavras.js';
import { balao } from '../../pecas/balao.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { contador } from '../../pecas/contador.js';
import { corDoCuidado } from '../../pecas/cor-do-cuidado.js';
import { html } from '../../pecas/html.js';
import { APONTA } from '../../pecas/kilo/aponta.js';
import { topo } from '../../pecas/topo.js';

const linha = (qual, { nome, valor, ...toques }) => contador({ ...toques, nome: html`${corDoCuidado(qual)}<b>${nome}</b>`, valor: html`<output>${valor}</output>` });
const emDias = (quantos) => plural(quantos, 'dia', 'dias');

/** É o número da tela do fogo. Subir o de uma semana já batida só vale no domingo. */
function treinar(caderno, agora) {
  const porSemana = metaEscolhida(caderno, agora);
  return html`${linha('treino', { nome: 'Treinar', valor: emDias(porSemana), acao: 'anda-meta', menos: 'Menos dias de treino', mais: 'Mais dias de treino' })}
      ${porSemana === fogoDe(caderno, agora).meta ? '' : html`<p>O número novo começa no domingo.</p>`}`;
}

/** Um para cada assunto ligado. A água e o sono são os números das telas deles. */
const LINHAS = {
  treino: treinar,
  agua: (caderno, agora) => linha('agua', { nome: 'Água por dia', valor: plural(metaDaAgua(caderno, chaveDoDia(agora)), 'copo', 'copos'), acao: 'anda-meta-da-agua', menos: 'Menos copos por dia', mais: 'Mais copos por dia' }),
  comida: (caderno) => linha('comida', { nome: segueDieta(caderno) ? 'Seguir a dieta' : 'Comer bem', valor: emDias(diasDeDieta(caderno)), acao: 'anda-dias-de-dieta', menos: 'Menos dias comendo bem', mais: 'Mais dias comendo bem' }),
  sono: (caderno, agora) => linha('sono', { nome: 'Dormir', valor: duracao(metaDoSono(caderno, chaveDoDia(agora))), acao: 'anda-meta-do-sono', menos: 'Meia hora de sono a menos', mais: 'Meia hora de sono a mais' }),
};

export function desenha({ caderno, tela, agora }) {
  const { tipo, semanas, semData, mudando } = tela;
  return html`<section class="tela tela--plano${mudando ? ' is-mudando' : ''}">
    ${topo({ volta: mudando ? 'abre-meta' : 'troca-meta', texto: 'Voltar', lado: html`<span class="topo-meio">${nomeDoTipo(tipo)}, ${semData ? 'sem data' : nomeDoPrazo(semanas)}</span>` })}
    ${balao(mudando ? 'O que você quer mudar?' : 'Fiz seu plano. Dá pra mudar!')}${APONTA}
    <h1 class="entra">Toda semana</h1>
    <div class="cartao plano-da-semana entra">${assuntosLigados(caderno).map(({ id }) => LINHAS[id](caderno, agora))}</div>
    ${mudando ? html`<div class="lado-a-lado entra">${botaoLiso('troca-meta', 'Meta e prazo')}${botaoLiso('encerra-meta', 'Encerrar meta')}</div>` : ''}
    <div class="empurra entra">${botaoGrande('fecha-plano', 'Fechado!')}</div>
  </section>`;
}
