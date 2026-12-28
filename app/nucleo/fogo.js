// O fogo: quantas semanas seguidas a pessoa bateu a meta de treinos. Sai dos treinos anotados, nada dele fica guardado.
// Uma semana é a chave do domingo dela. settings.metas tem a meta escolhida e a semana em que ela começa: { '2026-10-18': 4 }.
import { domingoDe, somaSemanas } from './calendario.js';
import { limita } from './numeros.js';
import { ehAvulsa } from './rodadas.js';

const META_DE_COMECO = 3, MENOR_META = 1, MAIOR_META = 7;
/** Com quantas semanas o fogo cresce. */
export const CRESCE_COM = [1, 4, 8, 12, 26, 52];

/** De 0 (apagado) a 6. */
export const tamanhoDoFogo = (semanas) => CRESCE_COM.filter((quantas) => semanas >= quantas).length;

/** Quantas semanas faltam para o fogo crescer. null no maior tamanho. */
export function faltaParaCrescer(semanas) {
  const proximo = CRESCE_COM.find((quantas) => quantas > semanas);
  return proximo ? proximo - semanas : null;
}

export function metaDaSemana({ settings }, semana) {
  const metas = settings.metas || {}, vale = Object.keys(metas).filter((desde) => desde <= semana).sort().at(-1);
  return vale ? metas[vale] : META_DE_COMECO;
}

/** A última meta que a pessoa escolheu, mesmo que só comece no domingo. */
export const metaEscolhida = (caderno, agora) => metaDaSemana(caderno, somaSemanas(domingoDe(agora), 1));

/** Os treinos encerrados com musculação, separados por semana. O dia de um treino é o dia em que ele começou. */
function treinosPorSemana({ logs, sessions }) {
  const comMusculacao = new Set(logs.filter(({ tech }) => tech !== 'time').map(({ sid }) => sid)), semanas = new Map();
  for (const rodada of sessions) {
    if (ehAvulsa(rodada) || !rodada.closedAt || !comMusculacao.has(rodada.id)) continue;
    const semana = domingoDe(rodada.startedAt);
    semanas.set(semana, (semanas.get(semana) || 0) + 1);
  }
  return semanas;
}

/**
 * semanas é o tamanho do fogo, e passadas é ele sem a semana atual. treinos e meta são os da semana atual.
 * apagouEm é a semana que apagou o último fogo. null se ele está aceso ou se nunca teve um.
 */
export function fogoDe(caderno, agora) {
  const atual = domingoDe(agora), porSemana = treinosPorSemana(caderno), treinos = porSemana.get(atual) || 0, meta = metaDaSemana(caderno, atual);
  let passadas = 0, recorde = 0, apagouEm = null;
  for (let semana = [...porSemana.keys(), atual].sort()[0]; semana < atual; semana = somaSemanas(semana, 1)) {
    const bateu = (porSemana.get(semana) || 0) >= metaDaSemana(caderno, semana);
    if (!bateu && passadas) apagouEm = semana;
    passadas = bateu ? passadas + 1 : 0;
    recorde = Math.max(recorde, passadas);
  }
  const semanas = passadas + (treinos >= meta ? 1 : 0);
  return { semanas, passadas, recorde: Math.max(recorde, semanas), treinos, meta, apagouEm: semanas ? null : apagouEm };
}

/**
 * As metas com a nova, que vale da semana atual em diante. Se a semana já foi batida e a nova é maior, ela começa no domingo.
 * Nada sai da lista: assim dá para juntar o que foi escolhido em dois aparelhos.
 */
export function metasComNova(caderno, nova, agora) {
  const atual = domingoDe(agora), seguinte = somaSemanas(atual, 1), { treinos, meta } = fogoDe(caderno, agora);
  const metas = caderno.settings.metas || {}, valor = limita(nova, MENOR_META, MAIOR_META);
  if (treinos >= meta && valor > meta) return { ...metas, [seguinte]: valor };
  return { ...metas, [atual]: valor, ...(seguinte in metas ? { [seguinte]: valor } : {}) };
}

/** A semana que esta rodada acabou de bater. null se não bateu, ou se a festa dela já foi. */
export function semanaParaFestejar(caderno, rodada) {
  const semana = domingoDe(rodada.startedAt), porSemana = treinosPorSemana(caderno), semEla = { ...caderno, sessions: caderno.sessions.filter(({ id }) => id !== rodada.id) };
  const antes = treinosPorSemana(semEla).get(semana) || 0, meta = metaDaSemana(caderno, semana);
  return antes < meta && porSemana.get(semana) >= meta && caderno.settings.festaDoFogo !== semana ? semana : null;
}

/** Se a tela do fogo apagado ainda precisa aparecer sozinha. Um treino que passou da meia-noite de sábado ainda pode salvar a semana. */
export function temFogoApagadoParaVer(caderno, agora) {
  const { apagouEm } = fogoDe(caderno, agora), atual = domingoDe(agora);
  if (!apagouEm || caderno.settings.fogoApagado === apagouEm) return false;
  return !caderno.sessions.some((rodada) => !rodada.closedAt && !ehAvulsa(rodada) && domingoDe(rodada.startedAt) < atual);
}

/** O que muda no fogo se este registro for apagado: { oque, de, para }. null se nada muda. */
export function mudancaAoApagar(caderno, id, agora) {
  const antes = fogoDe(caderno, agora), depois = fogoDe({ ...caderno, logs: caderno.logs.filter((registro) => registro.id !== id) }, agora);
  const oque = ['semanas', 'recorde'].find((campo) => antes[campo] !== depois[campo]);
  return oque ? { oque, de: antes[oque], para: depois[oque] } : null;
}
