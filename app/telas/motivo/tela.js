// A folha que pergunta por que o treino ficou abaixo do normal.
import { MOTIVOS } from '../../nucleo/atividades.js';
import { comparaRodada } from '../../nucleo/comparacao.js';
import { diaEMes } from '../../nucleo/datas.js';
import { porcento } from '../../nucleo/numeros.js';
import { estaCompleta, exerciciosFeitos, rodadaDe } from '../../nucleo/rodadas.js';
import { treinoDe } from '../../nucleo/treinos.js';
import { CANETA } from '../../pecas/campo.js';
import { folhaDeBaixo } from '../../pecas/folha-de-baixo.js';
import { html } from '../../pecas/html.js';

function oQueHouve(caderno, rodada) {
  const treino = treinoDe(caderno, rodada.wid);
  if (treino && !estaCompleta(caderno, treino, rodada)) {
    return `Você encerrou com ${exerciciosFeitos(caderno, rodada.id)} de ${treino.exercises.length} exercícios`;
  }
  const comparacao = treino && comparaRodada(caderno, treino, rodada);
  if (comparacao?.parte == null || !comparacao.quandoAntes) return 'Ficou abaixo do normal';
  return `Ficou ${porcento(comparacao.parte).slice(1)} abaixo do treino de ${diaEMes(comparacao.quandoAntes)}`;
}

export function desenha({ caderno, folha }) {
  const opcao = ([chave, nome]) => html`<button class="tag" aria-pressed="${folha.motivos.includes(chave)}" data-a="marca-motivo" data-k="${chave}">${nome}</button>`;
  return folhaDeBaixo({
    titulo: 'rsT', fecha: 'fecha-folha', conteudo: html`<h2 id="rsT">O que rolou hoje?</h2>
      <p class="t-muted">${oQueHouve(caderno, rodadaDe(caderno, folha.sid))}. Acontece. Anota o motivo pra lembrar depois.</p>
      <div class="tags" role="group" aria-label="Motivos">${MOTIVOS.map(opcao)}</div>
      <div class="fgroup"><label class="t-label" for="rNote">Quer contar mais? (opcional)</label>
        <div class="field-wrap"><input id="rNote" class="field" data-in="nota-do-motivo" value="${folha.nota}" placeholder="ex.: dormi 4 horas" autocomplete="off" maxlength="200">${CANETA}</div></div>
      <button class="btn btn--go btn--wide" data-a="anota-motivo">Anotar o motivo</button>
      <button class="link" data-a="fecha-folha">agora não</button>`,
  });
}
