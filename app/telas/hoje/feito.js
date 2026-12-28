// O treino de hoje já foi: o Kilo dorme até a meia-noite.
import { resultadoDe, comparaRodada } from '../../nucleo/comparacao.js';
import { chaveDoDia } from '../../nucleo/datas.js';
import { treinoEmDestaque } from '../../nucleo/destaque.js';
import { porcento } from '../../nucleo/numeros.js';
import { ehRodadaLeve, estaCompleta, exerciciosFeitos } from '../../nucleo/rodadas.js';
import { nomeEmPartes, treinoDe } from '../../nucleo/treinos.js';
import { balao } from '../../pecas/balao.js';
import { botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { DORME } from '../../pecas/kilo/dorme.js';
import { FIM_DA_TELA, nomeComEtiqueta, outrosTreinos } from './outros-treinos.js';
import { semana } from './semana.js';

function comoFoi(caderno, treino, rodada) {
  if (ehRodadaLeve(caderno, rodada.id)) return 'leve';
  if (!estaCompleta(caderno, treino, rodada)) return `${exerciciosFeitos(caderno, rodada.id)} de ${treino.exercises.length}`;
  const { parte } = comparaRodada(caderno, treino, rodada), resultado = resultadoDe(caderno, rodada);
  if (parte == null) return '1ª vez';
  return resultado === 'keep' ? 'igual' : porcento(parte);
}

/** O treino pode ter sido apagado depois de feito: fica só o nome dele. */
function cartaoDoFeito(caderno, rodada) {
  const treino = treinoDe(caderno, rodada.wid);
  if (!treino) return html`<div class="cartao entra"><p class="linha"><b class="feito-nome">${nomeEmPartes({ name: rodada.name || 'Treino' }).titulo}</b></p></div>`;
  return html`<div class="cartao entra">
      <p class="linha"><b class="feito-nome">${nomeEmPartes(treino).titulo}</b><b class="feito-quanto feito-quanto--${resultadoDe(caderno, rodada)}">${comoFoi(caderno, treino, rodada)}</b></p>
      <button class="segue" data-a="ver-resultado" data-s="${rodada.id}">Ver o resultado${ICONE.segue}</button>
    </div>`;
}

export function feito({ caderno, agora }, rodada) {
  const proximo = treinoEmDestaque(caderno);
  return html`<section class="tela">
    ${semana({ caderno, agora })}
    ${balao('Feito! Agora descansa.')}${DORME}
    ${cartaoDoFeito(caderno, rodada)}
    ${proximo ? html`<div class="proximo entra"><h2>O próximo é</h2>${botaoLiso('abre-treino', html`<span>${nomeComEtiqueta(proximo)}</span>${ICONE.segue}`, { dados: html` data-w="${proximo.id}"`, classe: ' liso--largo' })}</div>` : ''}
    ${outrosTreinos(caderno, proximo)}
    ${botaoLiso('nova-atividade', 'Fiz outra atividade', { dados: html` data-d="${chaveDoDia(agora)}"`, classe: ' entra' })}
    ${FIM_DA_TELA}
  </section>`;
}
