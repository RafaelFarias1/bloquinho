// O treino de hoje já foi: o Kilo dorme até a meia-noite. Com a meta da água batida, o dia está completo e ele ergue o troféu.
import { resultadoDe, comparaRodada } from '../../nucleo/comparacao.js';
import { chaveDoDia } from '../../nucleo/datas.js';
import { treinoEmDestaque } from '../../nucleo/destaque.js';
import { porcento } from '../../nucleo/numeros.js';
import { ehRodadaLeve, estaCompleta, exerciciosFeitos } from '../../nucleo/rodadas.js';
import { nomeEmPartes, treinoDe } from '../../nucleo/treinos.js';
import { balao } from '../../pecas/balao.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { DORME } from '../../pecas/kilo/dorme.js';
import { ORGULHO } from '../../pecas/kilo/orgulho.js';
import { fileira } from './fileira.js';
import { FIM_DA_TELA, caminhoDoTreino, outrosTreinos } from './outros-treinos.js';
import { alto, semana } from './semana.js';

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

/** A semana, o próximo treino, os outros e os botões do fim. */
function oResto({ caderno, agora }) {
  const proximo = treinoEmDestaque(caderno);
  return html`${semana({ caderno, agora })}
    ${caminhoDoTreino('O próximo é', proximo)}
    ${outrosTreinos(caderno, proximo)}
    ${botaoLiso('nova-atividade', 'Fiz outra atividade', { dados: html` data-d="${chaveDoDia(agora)}"`, classe: ' entra' })}
    ${FIM_DA_TELA}`;
}

export const feito = ({ caderno, agora }, rodada) => html`<section class="tela">
    ${alto({ caderno, agora })}
    ${balao('Feito! Agora descansa.')}${DORME}
    ${cartaoDoFeito(caderno, rodada)}
    ${fileira({ caderno, agora })}
    ${oResto({ caderno, agora })}
  </section>`;

/** Só com a água ligada: por isso o texto cita os dois. */
export const completo = ({ caderno, agora }, rodada) => html`<section class="tela tela--hoje">
    ${alto({ caderno, agora })}
    ${balao('Fechou tudo! Que orgulho!')}${ORGULHO}
    <div class="cartao destaque entra"><h2>Dia completo</h2><p>Treino e água.</p>${botaoGrande('calendario', 'Ver a semana')}</div>
    ${fileira({ caderno, agora })}
    ${cartaoDoFeito(caderno, rodada)}
    ${oResto({ caderno, agora })}
  </section>`;
