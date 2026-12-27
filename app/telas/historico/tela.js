// Tudo o que já foi anotado de um exercício.
import { diaEMes, idadeDaTinta } from '../../nucleo/datas.js';
import { numero } from '../../nucleo/numeros.js';
import { plural } from '../../nucleo/palavras.js';
import { diferenca, textoDaCarga } from '../../nucleo/progresso.js';
import { tecnicaDe } from '../../nucleo/tecnicas.js';
import { exercicioDe, registrosDoExercicio, treinoDe } from '../../nucleo/treinos.js';
import { etiqueta } from '../../pecas/etiqueta.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { grafico } from './grafico.js';

function linha(registro, anterior, agora) {
  const feito = registro.tech === 'time'
    ? html`<td>${numero(registro.total)}</td><td>${numero(registro.km)}</td>`
    : html`<td>${textoDaCarga(registro) ?? '—'}</td><td class="reps">${(registro.reps || []).join('·')} <b>= ${numero(registro.total)}</b></td>`;
  return html`<tr id="log-${registro.id}" class="aged" style="--age:${idadeDaTinta(registro.ts, agora)}">
      <td>${diaEMes(registro.ts)}</td>
      ${feito}
      <td>${anterior ? etiqueta(diferenca(registro, anterior).parte) : html`<span class="t-muted">—</span>`}</td>
      <td><button class="del" data-a="apaga-registro" data-l="${registro.id}" aria-label="apagar registro de ${diaEMes(registro.ts)}">${ICONE.xis}</button></td>
    </tr>`;
}

function tabela(registros, cardio, agora) {
  if (!registros.length) return html`<p class="t-muted empty">Ainda não tem nada anotado aqui. Faz uma vez e ela aparece nesta página.</p>`;
  const colunas = cardio ? ['min', 'km', 'tempo'] : ['kg', 'reps', 'volume'];
  const linhas = registros.map((registro, i) => linha(registro, registros[i - 1], agora)).reverse();
  return html`<div class="table-wrap hist"><table class="compare-t">
    <thead><tr><th scope="col">data</th>${colunas.map((coluna) => html`<th scope="col">${coluna}</th>`)}<th scope="col"><span class="sr">apagar</span></th></tr></thead>
    <tbody>${linhas}</tbody></table></div>`;
}

export function desenha({ caderno, tela, agora }) {
  const treino = treinoDe(caderno, tela.wid), exercicio = exercicioDe(caderno, tela.wid, tela.eid);
  const registros = registrosDoExercicio(caderno, exercicio.id), tecnica = tecnicaDe(exercicio), cardio = tecnica.mode === 'time';
  return html`<nav class="crumbs"><button class="link link--back" data-a="abre-treino" data-w="${treino.id}">${ICONE.voltar}${treino.name || 'treino'}</button></nav>
  <h1 class="t-title">${exercicio.name || 'Exercício'}</h1>
  <p class="t-note">${tecnica.nome} · ${plural(registros.length, 'registro', 'registros')}</p>
  ${registros.length >= 2 ? grafico(registros, cardio) : ''}
  ${tabela(registros, cardio, agora)}
  <div class="hist-go"><button class="btn btn--go btn--wide" data-a="faz-exercicio" data-e="${exercicio.id}">${ICONE.comeca}<span>Fazer agora</span></button></div>`;
}
