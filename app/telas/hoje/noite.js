// A hora de deitar chegou: o Kilo boceja, e o treino do dia, feito ou por fazer, fica logo abaixo da fileira.
import { ehPrimeiroDia, treinoEmDestaque } from '../../nucleo/destaque.js';
import { diaCompleto } from '../../nucleo/dia.js';
import { horaEscrita, metaEscrita, planoDoSono } from '../../nucleo/hora-de-dormir.js';
import { balao } from '../../pecas/balao.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { kiloDeHoje } from '../../pecas/kilo-de-hoje.js';
import { cartaoDoFeito, depoisDoTreino } from './feito.js';
import { fileira } from './fileira.js';
import { treinoPorFazer, verOExemplo } from './outros-treinos.js';
import { alto } from './semana.js';

const montar = (caderno) => html`${botaoLiso('novo-treino', 'Montar meu treino', { classe: ' entra' })}${verOExemplo(caderno)}`;

function oTreino({ caderno, agora }, rodada) {
  if (rodada) return html`${cartaoDoFeito(caderno, rodada)}${depoisDoTreino({ caderno, agora })}`;
  return ehPrimeiroDia(caderno) || !treinoEmDestaque(caderno) ? montar(caderno) : treinoPorFazer({ caderno, agora });
}

/** rodada é o treino feito hoje, ou null. */
export function noite({ caderno, agora }, rodada) {
  const { hora, meta } = planoDoSono(caderno, agora);
  return html`<section class="tela tela--hoje">
    ${alto({ caderno, agora })}
    ${balao(diaCompleto(caderno, agora) ? 'Dia cheio! Só falta dormir.' : 'Tô com um sono…')}${kiloDeHoje(caderno, agora)}
    <div class="cartao destaque entra"><h2>Hora de deitar</h2><p>Para acordar às ${horaEscrita(hora)} com ${metaEscrita(meta)}.</p>${botaoGrande('vai-dormir', 'Vou dormir')}</div>
    ${fileira({ caderno, agora })}
    ${oTreino({ caderno, agora }, rodada)}
  </section>`;
}
