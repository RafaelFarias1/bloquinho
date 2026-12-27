// O quadro que compara a rodada com o treino anterior.
import { diaEMes, mesmoDia } from '../../nucleo/datas.js';
import { numero, porcento } from '../../nucleo/numeros.js';
import { direcao, textoDaCarga } from '../../nucleo/progresso.js';
import { exercicioDe } from '../../nucleo/treinos.js';
import { etiqueta } from '../../pecas/etiqueta.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { linhaDoMotivo } from '../../pecas/motivo.js';
import { torto } from '../../pecas/sorteio.js';
import { MUITO_BEM } from './muito-bem.js';

function frase({ parte, quandoAntes }) {
  if (parte == null) return 'Primeiro registro desse treino. Na próxima vez eu comparo com este.';
  const antes = quandoAntes ? `treino de ${diaEMes(quandoAntes)}` : 'último treino', sentido = direcao(parte);
  if (sentido === 'up') return html`Você progrediu <span class="circled">${porcento(parte)}${ICONE.volta}</span> em relação ao ${antes}.`;
  if (sentido === 'down') return `Ficou ${porcento(parte).slice(1)} abaixo do ${antes}. Normal oscilar (sono, comida, estresse). Foco no próximo.`;
  return `Mesmo volume do ${antes}. No próximo, busca 1 rep a mais.`;
}

/** O valor de antes riscado de caneta ao lado do novo, como quem corrige o caderno. */
const riscado = (valor, chave) => html`<span class="sr">de </span><s class="was" style="${torto(chave, 0.6)}">${valor}</s><span class="sr"> para</span> `;
const seMudou = (antes, agora, chave) => (antes === agora ? '' : riscado(antes, chave));

function linha(caderno, treino, { agora, antes, mudou }) {
  const nome = exercicioDe(caderno, treino.id, agora.eid)?.name || agora.name || 'Exercício';
  const cardio = agora.tech === 'time', unidade = cardio ? 'min' : 'reps', feito = numero(agora.total), carga = textoDaCarga(agora) ?? '—';
  const cargaAntes = antes ? seMudou(textoDaCarga(antes) ?? '—', carga, `${agora.id}:kg`) : '';
  const feitoAntes = antes ? seMudou(numero(antes.total), feito, `${agora.id}:${unidade}`) : '';
  return html`<tr><th scope="row">${nome}</th><td class="kr">${cardio ? '' : html`<span>${cargaAntes}${carga} kg</span>`}<span>${feitoAntes}${feito} ${unidade}</span></td><td>${mudou ? etiqueta(mudou.parte) : html`<span class="t-muted">1ª vez</span>`}</td></tr>`;
}

/** final: a rodada já fechou. nova: acabou de fechar, então o carimbo de parabéns bate na página. */
export function comparacaoDaRodada({ caderno, treino, rodada, comparacao, final, nova = false, agora }) {
  const quando = !final ? 'Até agora' : mesmoDia(rodada.startedAt, agora) ? 'Hoje' : `Treino de ${diaEMes(rodada.startedAt)}`;
  const progrediu = comparacao.parte != null && direcao(comparacao.parte) === 'up';
  return html`<section class="card card--flat compare${final ? ' compare--final' : ''}" aria-label="Progresso">
    ${final && progrediu ? html`<svg class="teacher${nova ? ' is-new' : ''}" viewBox="0 0 120 120" aria-hidden="true">${MUITO_BEM}</svg>` : ''}
    <p class="t-label">${quando}${comparacao.quandoAntes ? ` vs. ${diaEMes(comparacao.quandoAntes)}` : ''}</p>
    <p class="compare-say">${frase(comparacao)}</p>
    <div class="table-wrap"><table class="compare-t">
      <thead><tr><th scope="col">exercício</th><th scope="col">carga e reps</th><th scope="col">volume</th></tr></thead>
      <tbody>${comparacao.linhas.map((uma) => linha(caderno, treino, uma))}</tbody>
    </table></div>
    ${comparacao.comparadas ? html`<p class="t-note">Volume é carga × reps somadas.</p>` : ''}
    ${final && rodada.below ? linhaDoMotivo(rodada) : ''}
  </section>`;
}
