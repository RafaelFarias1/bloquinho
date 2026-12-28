// O dia escolhido, igual na semana e no mês: a cara do Kilo naquele dia, os assuntos ligados, os hábitos feitos e um cartão para cada treino ou atividade.
import { aguaDoDia } from '../../nucleo/agua.js';
import { assuntosLigados } from '../../nucleo/assuntos.js';
import { caraDoDiaPassado } from '../../nucleo/cara.js';
import { REFEICOES, anotada, boasDoDia, comidaDoDia, comidaLigada, resumoDaRefeicao } from '../../nucleo/comida.js';
import { dataDaChave, porExtenso } from '../../nucleo/datas.js';
import { DIAS_POR_EXTENSO, habitosFeitos } from '../../nucleo/habitos.js';
import { duracao } from '../../nucleo/hora-de-dormir.js';
import { lista } from '../../nucleo/palavras.js';
import { noitesDoDia } from '../../nucleo/sono.js';
import { botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { kiloDeHoje } from '../../pecas/kilo-de-hoje.js';
import { ACENA } from '../../pecas/kilo/acena.js';
import { CARAS } from '../../pecas/kilo/cara.js';
import { EXIBE_CAINDO } from '../../pecas/kilo/exibe.js';
import { cartaoDaRodada, nomeDaRodada } from './cartao.js';

const ICONES = { treino: ICONE.treino, agua: ICONE.gota, comida: ICONE.comida, sono: ICONE.lua };
const NADA = 'Não anotado';

function kiloDoDia(dia, { separado: { caderno }, hoje, agora }) {
  if (dia === hoje) return kiloDeHoje(caderno, agora);
  const { falta, forte } = caraDoDiaPassado(caderno, dia);
  return CARAS[falta] ?? (forte ? EXIBE_CAINDO : ACENA);
}

/** Cada assunto em poucas palavras, ou vazio se a pessoa não anotou. */
const COMO_FOI = {
  treino: ({ caderno, treinados }, dia) => lista([...new Set((treinados.get(dia) || []).map((rodada) => nomeDaRodada(caderno, rodada)))]),
  agua({ caderno }, dia) {
    const { copos, meta } = aguaDoDia(caderno, dia);
    return copos ? `${copos} de ${meta} copos` : '';
  },
  comida({ caderno }, dia) {
    const { anotadas, total } = comidaDoDia(caderno, dia);
    return anotadas ? `${boasDoDia(caderno, dia)} de ${total} boas` : '';
  },
  sono({ caderno, sonos }, dia) {
    if (sonos.has(dia)) return duracao(sonos.get(dia).minutos);
    return noitesDoDia(caderno, dia).length ? 'Falta a hora de acordar' : '';
  },
};

const assunto = ({ id, nome, encheu }, separado, dia) => html`<p class="assunto assunto--${id}${encheu(separado, dia) ? ' is-cheio' : ''}"><i>${ICONES[id]}</i><span><b class="sr">${nome}: </b>${COMO_FOI[id](separado, dia) || NADA}</span></p>`;

/** As 4 refeições, sem botão de mudar. Sem nenhuma anotada, basta o "Não anotado" do assunto. */
function refeicoes(caderno, dia) {
  if (!comidaLigada(caderno) || !comidaDoDia(caderno, dia).anotadas) return '';
  const linha = ({ id, nome }) => {
    const refeicao = anotada(caderno, dia, id);
    return html`<li><b>${nome}</b><span>${refeicao ? resumoDaRefeicao(refeicao) : NADA}</span></li>`;
  };
  return html`<ul>${REFEICOES.map(linha)}</ul>`;
}

function osHabitos(caderno, dia) {
  const feitos = habitosFeitos(caderno, dia);
  return feitos.length ? html`<ul class="habitos-feitos" aria-label="Hábitos feitos">${feitos.map(({ nome }) => html`<li><i>${ICONE.feito}</i><span>${nome}</span></li>`)}</ul>` : '';
}

function oQueFoi(titulo, dia, { separado, hoje, agora }) {
  const { caderno, treinados } = separado;
  return html`<article class="cartao anotacao resumo-do-dia entra">
      <div class="linha">${titulo}${kiloDoDia(dia, { separado, hoje, agora })}</div>
      <div class="assuntos">${assuntosLigados(caderno).map((um) => assunto(um, separado, dia))}</div>
      ${refeicoes(caderno, dia)}
      ${osHabitos(caderno, dia)}
    </article>
    ${(treinados.get(dia) || []).map((rodada) => cartaoDaRodada(caderno, rodada))}
    ${botaoLiso('nova-atividade', html`${ICONE.poe}Outra atividade`, { dados: html` data-d="${dia}"`, classe: ' liso--outra entra' })}`;
}

const aindaNaoChegou = (titulo) => html`<article class="cartao anotacao resumo-do-dia entra"><div class="linha">${titulo}${ACENA}</div><p>Esse dia ainda não chegou.</p></article>`;

/** separado é o caderno já separado por dia: veja nucleo/assuntos.js. */
export function oDia(dia, { separado, hoje, agora }) {
  const data = dataDaChave(dia), titulo = html`<h2>${DIAS_POR_EXTENSO[data.getDay()]}, ${data.getDate()}</h2>`;
  return html`<section class="do-dia" aria-label="${porExtenso(data)}">
      ${dia > hoje ? aindaNaoChegou(titulo) : oQueFoi(titulo, dia, { separado, hoje, agora })}
    </section>`;
}
