// Fazendo um exercício: o preparo, a série, o descanso e o exercício feito.
import { estaCompleta, registrosDaRodada } from '../../nucleo/rodadas.js';
import { configuracao } from '../../nucleo/tecnicas.js';
import { exercicioDe, treinoDe } from '../../nucleo/treinos.js';
import { botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { topo } from '../../pecas/topo.js';
import { descanso } from './descanso.js';
import { cronometro, naSerie } from './fazendo.js';
import { cardioFeito, exercicioFeito } from './feito.js';
import { falhou } from './falhou.js';
import { folhaAberta } from './folhas.js';
import { preparo } from './preparo.js';

/** O exercício é o último que falta para fechar o treino. */
function ehOUltimo(caderno, treino, serie) {
  const comEste = { logs: [...registrosDaRodada(caderno, serie.sid), { sid: serie.sid, eid: serie.eid }] };
  return estaCompleta(comEste, treino, { id: serie.sid });
}

function juntaDados({ caderno, serie, agora }) {
  const exercicio = exercicioDe(caderno, serie.wid, serie.eid), treino = treinoDe(caderno, serie.wid);
  return { caderno, serie, agora, exercicio, treino, cfg: configuracao(exercicio, serie.leve), ehUltimo: ehOUltimo(caderno, treino, serie) };
}

function fase(dados) {
  const { serie: { phase, ask }, cfg } = dados, cardio = cfg.mode === 'time';
  if (ask?.nome === 'falha') return falhou(dados);
  if (phase === 'ready') return preparo(dados);
  if (phase === 'work') return cardio ? cronometro(dados) : naSerie(dados);
  if (phase === 'rest') return descanso(dados);
  return cardio ? cardioFeito(dados) : exercicioFeito(dados);
}

export function desenha(estado) {
  const dados = juntaDados(estado), { exercises } = dados.treino;
  return html`<section class="tela tela--serie">
    ${topo({ volta: 'sai-da-serie', texto: 'Lista', meio: `${exercises.indexOf(dados.exercicio) + 1} de ${exercises.length}`, lado: botaoLiso('abre-mais', 'Mais', { classe: ' liso--topo' }) })}
    ${fase(dados)}
  </section>`;
}

export const desenhaFolha = (estado) => folhaAberta(juntaDados(estado));
