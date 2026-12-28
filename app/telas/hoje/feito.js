// O treino de hoje já foi: o Kilo dorme até a meia-noite. Se falta água, comida ou sono, a cara dele mostra. Com os cuidados ligados em dia, o dia está completo e ele ergue o troféu.
import { caraDoDia } from '../../nucleo/cara.js';
import { resultadoDe, comparaRodada } from '../../nucleo/comparacao.js';
import { chaveDoDia } from '../../nucleo/datas.js';
import { treinoEmDestaque } from '../../nucleo/destaque.js';
import { oQueCompletou } from '../../nucleo/dia.js';
import { porcento } from '../../nucleo/numeros.js';
import { ehRodadaLeve, estaCompleta, exerciciosFeitos } from '../../nucleo/rodadas.js';
import { nomeEmPartes, treinoDe } from '../../nucleo/treinos.js';
import { balao } from '../../pecas/balao.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { CARAS } from '../../pecas/kilo/cara.js';
import { DORME } from '../../pecas/kilo/dorme.js';
import { ORGULHO } from '../../pecas/kilo/orgulho.js';
import { kiloDoDia, oQueFalta } from './cara.js';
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
export function cartaoDoFeito(caderno, rodada) {
  const treino = treinoDe(caderno, rodada.wid);
  if (!treino) return html`<div class="cartao entra"><p class="linha"><b class="feito-nome">${nomeEmPartes({ name: rodada.name || 'Treino' }).titulo}</b></p></div>`;
  return html`<div class="cartao entra">
      <p class="linha"><b class="feito-nome">${nomeEmPartes(treino).titulo}</b><b class="feito-quanto feito-quanto--${resultadoDe(caderno, rodada)}">${comoFoi(caderno, treino, rodada)}</b></p>
      <button class="segue" data-a="ver-resultado" data-s="${rodada.id}">Ver o resultado${ICONE.segue}</button>
    </div>`;
}

/** A semana, o próximo treino, os outros e os botões do fim. */
export function depoisDoTreino({ caderno, agora }) {
  const proximo = treinoEmDestaque(caderno);
  return html`${semana({ caderno, agora })}
    ${caminhoDoTreino('O próximo é', proximo)}
    ${outrosTreinos(caderno, proximo)}
    ${botaoLiso('nova-atividade', 'Fiz outra atividade', { dados: html` data-d="${chaveDoDia(agora)}"`, classe: ' entra' })}
    ${FIM_DA_TELA}`;
}

const FEITO = { fala: 'Feito! Agora descansa.', kilo: DORME };

/** Só cansado, ele descansa do mesmo jeito. Com sede ou fome, o cartão que resolve vem antes do resultado. */
export function feito({ caderno, agora }, rodada) {
  const cara = caraDoDia(caderno, agora);
  return html`<section class="tela${cara.botao ? ' tela--hoje' : ''}">
    ${alto({ caderno, agora })}
    ${cara.falta === 'sono' ? html`${balao('Feito, mesmo cansado! Agora descansa.')}${CARAS.sono}` : kiloDoDia(cara, FEITO)}
    ${oQueFalta(cara, caderno)}
    ${cartaoDoFeito(caderno, rodada)}
    ${fileira({ caderno, agora })}
    ${depoisDoTreino({ caderno, agora })}
  </section>`;
}

/** O texto cita só o que a pessoa ligou. */
export const completo = ({ caderno, agora }, rodada) => html`<section class="tela tela--hoje">
    ${alto({ caderno, agora })}
    ${balao('Fechou tudo! Que orgulho!')}${ORGULHO}
    <div class="cartao destaque entra"><h2>Dia completo</h2><p>${oQueCompletou(caderno, agora)}</p>${botaoGrande('calendario', 'Ver a semana')}</div>
    ${fileira({ caderno, agora })}
    ${cartaoDoFeito(caderno, rodada)}
    ${depoisDoTreino({ caderno, agora })}
  </section>`;
