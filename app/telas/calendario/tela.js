// O mês com a cor de cada dia e o que foi feito no dia escolhido.
import { folhaDoMes, mesDe } from '../../nucleo/calendario.js';
import { resultadoDoDia } from '../../nucleo/comparacao.js';
import { DIAS_DA_SEMANA, chaveDoDia, dataDaChave, porExtenso } from '../../nucleo/datas.js';
import { maiuscula, plural } from '../../nucleo/palavras.js';
import { diasTreinados } from '../../nucleo/rodadas.js';
import { botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { ACENA } from '../../pecas/kilo/acena.js';
import { legenda } from '../../pecas/legenda.js';
import { cartaoDaRodada } from './cartao.js';

const CORES = [['up', 'Subiu'], ['keep', 'Igual'], ['down', 'Dia fraco'], ['free', 'Outra']];
const EM_PALAVRAS = { up: 'subiu', keep: 'igual', down: 'dia fraco', free: 'outra atividade' };

/** Com cor, o que foi feito. Com o pontinho, mais de uma coisa no dia. */
function bolinha(chave, i, { caderno, hoje, escolhido, rodadas }) {
  const data = dataDaChave(chave), quantas = rodadas.length, resultado = resultadoDoDia(caderno, rodadas);
  const classe = `${resultado ? ` is-feito cor-${resultado}` : ''}${quantas > 1 ? ' tem-mais' : ''}${chave === hoje ? ' is-hoje' : ''}`;
  const feito = resultado ? `, ${EM_PALAVRAS[resultado]}${quantas > 1 ? `, ${quantas} anotações` : ''}` : '';
  const espera = resultado ? html` style="animation-delay:${(0.24 + i * 0.045).toFixed(2)}s"` : '';
  return html`<button class="dia-do-mes${classe}" data-a="escolhe-dia" data-d="${chave}" aria-pressed="${chave === escolhido}" aria-label="${porExtenso(data)}${feito}"${espera}>${data.getDate()}</button>`;
}

function mesInteiro(mes, situacao) {
  const { vazios, dias } = folhaDoMes(mes);
  return html`<div class="mes entra">
      ${DIAS_DA_SEMANA.map((letra) => html`<b aria-hidden="true">${letra}</b>`)}${Array.from({ length: vazios }, () => html`<span></span>`)}
      ${dias.map((chave, i) => bolinha(chave, i, { ...situacao, rodadas: situacao.treinados.get(chave) || [] }))}
    </div>`;
}

function nadaNoDia(aindaVem) {
  return html`<article class="cartao anotacao entra"><div class="pe-da-anotacao"><p>${aindaVem ? 'Esse dia ainda não chegou.' : 'Nada anotado nesse dia.'}</p>${ACENA}</div></article>`;
}

function oDia(chave, { caderno, treinados, hoje }) {
  const nome = porExtenso(dataDaChave(chave)), aindaVem = chave > hoje, rodadas = treinados.get(chave) || [];
  return html`<section class="do-dia" aria-label="${nome}">
      <h2>${maiuscula(nome)}</h2>
      ${rodadas.length ? rodadas.map((rodada) => cartaoDaRodada(caderno, rodada, rodada === rodadas.at(-1))) : nadaNoDia(aindaVem)}
      ${aindaVem ? '' : botaoLiso('nova-atividade', html`${ICONE.poe}Outra atividade`, { dados: html` data-d="${chave}"`, classe: ' liso--outra entra' })}
    </section>`;
}

function diaEscolhido({ dia: pedido, mes }, hoje) {
  if (pedido && mesDe(pedido) === mes) return pedido;
  return mes === mesDe(hoje) ? hoje : null;
}

export function desenha({ caderno, tela, agora }) {
  const hoje = chaveDoDia(agora), mes = tela.mes || mesDe(hoje), escolhido = diaEscolhido({ dia: tela.dia, mes }, hoje);
  const { primeiro, dias } = folhaDoMes(mes), nome = primeiro.toLocaleDateString('pt-BR', { month: 'long' }), noMes = `${nome} de ${primeiro.getFullYear()}`;
  const treinados = diasTreinados(caderno), situacao = { caderno, hoje, escolhido, treinados };
  const quantos = dias.filter((chave) => treinados.has(chave)).length;
  const muda = (d, rotulo, icone) => html`<button class="redondo redondo--fundo" data-a="muda-mes" data-d="${d}" aria-label="${rotulo}">${icone}</button>`;
  return html`<section class="tela">
    <header class="topo entra">${muda(-1, 'Mês anterior', ICONE.volta)}<h1 class="nome-do-mes">${maiuscula(nome)}</h1>${muda(1, 'Próximo mês', ICONE.segue)}</header>
    ${mesInteiro(mes, situacao)}
    <div class="entra">${legenda(CORES)}</div>
    <p class="dica entra">${quantos ? `${plural(quantos, 'dia', 'dias')} de treino em ${noMes}.` : `Nenhum treino anotado em ${noMes}.`}</p>
    ${escolhido ? oDia(escolhido, situacao) : html`<p class="cartao entra">Toca num dia pra ver o que foi feito.</p>`}
  </section>`;
}
