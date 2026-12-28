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

/** Os treinos que contam para o fogo: os encerrados com musculação. */
export function treinosQueValem({ logs, sessions }) {
  const comMusculacao = new Set(logs.filter(({ tech }) => tech !== 'time').map(({ sid }) => sid));
  return sessions.filter((rodada) => !ehAvulsa(rodada) && rodada.closedAt && comMusculacao.has(rodada.id));
}

/** Quantos treinos em cada semana. O dia de um treino é o dia em que ele começou. */
function treinosPorSemana(caderno) {
  const semanas = new Map();
  for (const rodada of treinosQueValem(caderno)) {
    const semana = domingoDe(rodada.startedAt);
    semanas.set(semana, (semanas.get(semana) || 0) + 1);
  }
  return semanas;
}

/**
 * Cada semana, da primeira com treino até a atual: { semana, treinos, meta, bateu, seguidas }.
 * seguidas é o tamanho do fogo nela. A semana atual ainda não acabou, então nunca o apaga.
 */
export function semanasDoFogo(caderno, agora) {
  const atual = domingoDe(agora), porSemana = treinosPorSemana(caderno), semanas = [];
  let seguidas = 0;
  for (let semana = [...porSemana.keys(), atual].sort()[0]; semana <= atual; semana = somaSemanas(semana, 1)) {
    const treinos = porSemana.get(semana) || 0, meta = metaDaSemana(caderno, semana), bateu = treinos >= meta;
    if (bateu) seguidas += 1;
    else if (semana < atual) seguidas = 0;
    semanas.push({ semana, treinos, meta, bateu, seguidas });
  }
  return semanas;
}

/**
 * semanas é o tamanho do fogo, e passadas é ele sem a semana atual. treinos e meta são os da semana atual.
 * apagouEm é a semana que apagou o último fogo. null se ele está aceso ou se nunca teve um.
 */
export function fogoDe(caderno, agora) {
  const todas = semanasDoFogo(caderno, agora), { treinos, meta, seguidas: semanas } = todas.at(-1), antes = todas.slice(0, -1);
  const apagou = antes.findLast(({ bateu }, i) => !bateu && antes[i - 1]?.seguidas);
  return {
    semanas, passadas: antes.at(-1)?.seguidas ?? 0, recorde: Math.max(...todas.map(({ seguidas }) => seguidas)), treinos, meta,
    apagouEm: semanas ? null : apagou?.semana ?? null,
  };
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

/** Um treino que passou da meia-noite de sábado e ainda pode salvar a semana que acabou. */
export const temTreinoDaSemanaPassada = ({ sessions }, agora) =>
  sessions.some((rodada) => !rodada.closedAt && !ehAvulsa(rodada) && domingoDe(rodada.startedAt) < domingoDe(agora));

/** Se a tela do fogo apagado ainda precisa aparecer sozinha. */
export function temFogoApagadoParaVer(caderno, agora) {
  const { apagouEm } = fogoDe(caderno, agora);
  return Boolean(apagouEm) && caderno.settings.fogoApagado !== apagouEm && !temTreinoDaSemanaPassada(caderno, agora);
}

export const semORegistro = (caderno, id) => ({ ...caderno, logs: caderno.logs.filter((registro) => registro.id !== id) });

/** O que muda no fogo se este registro for apagado: { oque, de, para }. null se nada muda. */
export function mudancaAoApagar(caderno, id, agora) {
  const antes = fogoDe(caderno, agora), depois = fogoDe(semORegistro(caderno, id), agora);
  const oque = ['semanas', 'recorde'].find((campo) => antes[campo] !== depois[campo]);
  return oque ? { oque, de: antes[oque], para: depois[oque] } : null;
}
