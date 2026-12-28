// O que a pessoa anota: rodadas, exercícios feitos, motivos e outras atividades.
import { dadosDaFicha, montaAtividade } from '../nucleo/atividades.js';
import { arrumaRodadas, fechaRodada } from '../nucleo/fechamento.js';
import { montaRegistro } from '../nucleo/registro.js';
import { estaCompleta, registrosDaRodada, rodadaAberta, rodadaDe } from '../nucleo/rodadas.js';
import { exercicioDe, treinoDe } from '../nucleo/treinos.js';
import { caderno, guardaRegistro, salva, salvaMudanca } from './caderno.js';
import { confereBarra } from './meta-com-prazo.js';
import { novoId } from './novo-id.js';

/** Continua a rodada aberta do treino ou começa uma. nova diz se acabou de começar. */
export function comecaRodada(wid) {
  const aberta = rodadaAberta(caderno, wid);
  if (aberta) return { rodada: aberta, nova: false };
  const rodada = { id: novoId(), wid, name: treinoDe(caderno, wid)?.name || '', startedAt: Date.now(), closedAt: null };
  caderno.sessions.push(rodada);
  salvaMudanca();
  return { rodada, nova: true };
}

export function desfazRodadaVazia(sid) {
  if (registrosDaRodada(caderno, sid).length) return;
  caderno.sessions = caderno.sessions.filter((rodada) => rodada.id !== sid);
  salvaMudanca();
}

/** Anota o exercício da série em andamento. Com o último do treino, a rodada fecha sozinha. */
export function anotaExercicio(serie) {
  const treino = treinoDe(caderno, serie.wid), exercicio = exercicioDe(caderno, serie.wid, serie.eid);
  // se a rodada fechou enquanto a série estava aberta (6 h parada), começa outra
  let rodada = rodadaDe(caderno, serie.sid);
  if (!rodada || rodada.closedAt) rodada = comecaRodada(serie.wid).rodada;
  const registro = montaRegistro({ id: novoId(), agora: Date.now(), sid: rodada.id, exercicio, serie });
  guardaRegistro(registro);
  if (treino.example) treino.example = false;
  const fechou = estaCompleta(caderno, treino, rodada);
  if (fechou) fechaRodada(caderno, rodada, treino, Date.now());
  salvaMudanca();
  if (fechou) confereBarra();
  return { registro, rodada, treino, fechou };
}

/** Encerra a rodada aberta antes do fim. Devolve null se não tem nenhuma aberta. */
export function encerraTreino(wid) {
  const rodada = rodadaAberta(caderno, wid);
  if (!rodada) return null;
  fechaRodada(caderno, rodada, treinoDe(caderno, wid), Date.now());
  salvaMudanca();
  confereBarra();
  return rodada;
}

/** Fecha as rodadas paradas há mais de 6 horas. */
export function fechaRodadasParadas() {
  if (arrumaRodadas(caderno, Date.now())) salva();
}

export function apagaRegistro(id) {
  caderno.logs = caderno.logs.filter((registro) => registro.id !== id);
  arrumaRodadas(caderno, Date.now());
  salva();
}

/** Diz se ficou algum motivo anotado. */
export function anotaMotivo(sid, motivos, nota) {
  const rodada = rodadaDe(caderno, sid);
  if (!rodada) return false;
  rodada.reasons = [...motivos];
  rodada.reasonNote = nota.trim() || null;
  salvaMudanca();
  return Boolean(rodada.reasons.length || rodada.reasonNote);
}

export function anotaAtividade(ficha) {
  caderno.sessions.push(montaAtividade(ficha, novoId(), Date.now()));
  salvaMudanca();
}

/** A correção fica no lugar da anotação antiga, no mesmo dia. Diz se a atividade ainda existia. */
export function corrigeAtividade(ficha) {
  const rodada = rodadaDe(caderno, ficha.sid);
  if (!rodada) return false;
  Object.assign(rodada, dadosDaFicha(ficha));
  salvaMudanca();
  return true;
}

export function apagaAtividade(id) {
  caderno.sessions = caderno.sessions.filter((rodada) => rodada.id !== id);
  salvaMudanca();
}
