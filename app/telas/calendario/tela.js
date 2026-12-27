// A página de frequência: o mês e o que foi feito no dia escolhido.
import { folhaDoMes, mesDe } from '../../nucleo/calendario.js';
import { resultadoDe } from '../../nucleo/comparacao.js';
import { DIAS_DA_SEMANA, chaveDoDia, dataDaChave, idadeDaTinta, porExtenso } from '../../nucleo/datas.js';
import { maiuscula, plural } from '../../nucleo/palavras.js';
import { diasTreinados } from '../../nucleo/rodadas.js';
import { rodape } from '../../pecas/abas.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { torto } from '../../pecas/sorteio.js';
import { cartaoDaRodada } from './cartao.js';

function quadradinho(chave, { caderno, hoje, escolhido, rodadas, agora }) {
  const data = dataDaChave(chave), quantas = rodadas.length;
  const classe = `${quantas ? ' is-on' : ''}${chave === hoje ? ' is-today' : ''}${chave === escolhido ? ' is-sel' : ''}${chave > hoje ? ' is-future' : ''}`;
  const jeito = quantas ? html` style="${torto(`${chave}:cal`, 0.7, idadeDaTinta(data.getTime(), agora))}"` : '';
  return html`<button class="cal-day${classe}" data-a="escolhe-dia" data-d="${chave}" aria-pressed="${chave === escolhido}" aria-label="${porExtenso(data)}${quantas ? `, ${plural(quantas, 'treino', 'treinos')}` : ''}">
      <span class="cal-n"${jeito}>${data.getDate()}</span>
      <span class="dots" aria-hidden="true">${rodadas.slice(0, 3).map((rodada) => html`<i class="dot dot--${resultadoDe(caderno, rodada)}"></i>`)}</span>
    </button>`;
}

function dia(chave, rodadas, { caderno, hoje, agora }) {
  const nome = porExtenso(dataDaChave(chave)), aindaVem = chave > hoje;
  const conteudo = rodadas.length
    ? html`<div class="day-list">${rodadas.map((rodada) => cartaoDaRodada(caderno, rodada, agora))}</div>`
    : html`<p class="t-muted">${aindaVem ? 'Esse dia ainda não chegou.' : 'Nada anotado nesse dia.'}</p>`;
  return html`<section class="cal-detail" aria-label="${nome}">
    <h2 class="t-section"><span class="under">${maiuscula(nome)}</span></h2>
    ${conteudo}
    ${aindaVem ? '' : html`<button class="btn btn--ghost btn--wide day-add" data-a="nova-atividade" data-d="${chave}">+ anotar outra atividade nesse dia</button>`}
  </section>`;
}

const legenda = html`<div class="cal-legend" aria-hidden="true"><span><i class="dot dot--up"></i>progrediu</span><span><i class="dot dot--keep"></i>manteve</span><span><i class="dot dot--down"></i>abaixo do normal</span><span><i class="dot dot--free"></i>outra atividade</span></div>`;

function diaEscolhido({ dia: pedido, mes }, hoje) {
  if (pedido && mesDe(pedido) === mes) return pedido;
  return mes === mesDe(hoje) ? hoje : null;
}

export function desenha({ caderno, tela, agora }) {
  const hoje = chaveDoDia(agora), mes = tela.mes || mesDe(hoje), escolhido = diaEscolhido({ dia: tela.dia, mes }, hoje);
  const { primeiro, vazios, dias } = folhaDoMes(mes), nome = primeiro.toLocaleDateString('pt-BR', { month: 'long' });
  const treinados = diasTreinados(caderno), rodadasDe = (chave) => treinados.get(chave) || [];
  const quantos = dias.filter((chave) => treinados.has(chave)).length;
  return html`<h1 class="t-title t-title--print page-top">Calendário</h1>
  <p class="t-note">${quantos ? `${plural(quantos, 'dia', 'dias')} de treino em ${nome}.` : `Nenhum treino anotado em ${nome}.`}</p>
  <div class="cal-nav">
    <button class="btn-round" data-a="muda-mes" data-d="-1" aria-label="Mês anterior">${ICONE.antes}</button>
    <p class="cal-title"><span class="t-label">Mês</span><b>${nome} de ${primeiro.getFullYear()}</b></p>
    <button class="btn-round" data-a="muda-mes" data-d="1" aria-label="Próximo mês">${ICONE.depois}</button>
  </div>
  <div class="cal-caption">Frequência de ${nome}</div>
  <div class="cal-grid">${DIAS_DA_SEMANA.map((letra) => html`<span class="cal-wk t-label" aria-hidden="true">${letra}</span>`)}${Array.from({ length: vazios }, () => html`<span aria-hidden="true"></span>`)}${dias.map((chave) => quadradinho(chave, { caderno, hoje, escolhido, rodadas: rodadasDe(chave), agora }))}</div>
  ${legenda}
  ${escolhido ? dia(escolhido, rodadasDe(escolhido), { caderno, hoje, agora }) : html`<p class="t-muted empty">Toca num dia pra ver o que foi feito.</p>`}
  ${rodape('calendario')}`;
}
