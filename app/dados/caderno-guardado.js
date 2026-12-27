// O caderno guardado no aparelho, que pode estar aberto em mais de uma aba.
// Cada aba lembra como ele estava na última vez que guardou ou recebeu. Se outra aba guardou depois, juntaAbas junta os dois.
import { NOMES, guarda, le } from './aparelho.js';
import { juntaAbas } from './juncao-das-abas.js';
import { TABELAS, emLinhas, emTexto } from './linhas.js';

/**
 * O que cada caderno aberto já viu: antes, o texto do caderno desta aba na última vez; guardado, o texto do aparelho que já está nela,
 * ou undefined se tem novidade esperando; ids, tudo o que ela tinha; apagados, os ids do que a pessoa apagou.
 */
const vistos = new WeakMap();
const semNada = () => ({ workouts: [], logs: [], sessions: [], settings: {}, apagados: [] });
const vistoPor = (caderno) => vistos.get(caderno) || { antes: null, guardado: null, ids: new Set(), apagados: new Set() };

const idsDe = (caderno) => new Set([...caderno.workouts, ...caderno.workouts.flatMap(({ exercises }) => exercises), ...caderno.sessions, ...caderno.logs].map(({ id }) => id));

/** apagados é um campo a mais: a versão anterior lê o caderno sem olhar para ele. Os outros nomes não mudam. */
const textoDe = ({ workouts, logs, sessions, settings }, apagados) =>
  JSON.stringify({ workouts, logs, sessions, settings, ...(apagados.size ? { apagados: [...apagados] } : {}) });

/** Devolve null se não tem caderno ou se ele não se lê. */
function abreTexto(texto) {
  try {
    const { workouts, logs, sessions, settings, apagados } = JSON.parse(texto);
    const caderno = { workouts: workouts || [], logs: logs || [], sessions: sessions || [], settings: settings || {}, apagados: apagados || [] };
    return [caderno.workouts, caderno.logs, caderno.sessions, caderno.apagados].every(Array.isArray) ? caderno : null;
  } catch {
    return null;
  }
}

export const leCaderno = (conta) => abreTexto(le(NOMES.caderno(conta)));

/** O caderno acabou de abrir com o que estava guardado. */
export function comecaAVer(conta, caderno) {
  const guardado = le(NOMES.caderno(conta)), apagados = new Set(abreTexto(guardado)?.apagados);
  vistos.set(caderno, { antes: textoDe(caderno, apagados), guardado, ids: idsDe(caderno), apagados });
}

/** O caderno desta aba com o que as outras guardaram, sem mudar o que ela mostra: { tudo, apagados, guardado, novidade }. */
export function juntaComGuardado(conta, caderno) {
  const visto = vistoPor(caderno), guardado = le(NOMES.caderno(conta)), novidade = guardado !== visto.guardado;
  const outro = novidade ? abreTexto(guardado) : null, { workouts, logs, sessions, settings } = caderno;
  const tudo = outro ? juntaAbas(caderno, abreTexto(visto.antes) || semNada(), outro) : { workouts, logs, sessions, settings };
  const conhecidos = [...visto.apagados, ...visto.ids, ...(outro ? [...outro.apagados, ...idsDe(outro)] : [])];
  const ficaram = idsDe(tudo);
  return { tudo, apagados: new Set(conhecidos.filter((id) => !ficaram.has(id))), guardado, novidade };
}

/** O que foi para o aparelho tem mais do que esta aba mostra: ela recebe depois, em pegaNovidades. */
const deixaEsperando = (caderno, apagados) =>
  vistos.set(caderno, { antes: textoDe(caderno, apagados), guardado: undefined, ids: idsDe(caderno), apagados });

/** Guarda sem apagar o que outra aba guardou. Diz se coube no aparelho. */
export function guardaCaderno(conta, caderno) {
  const { tudo, apagados, novidade } = juntaComGuardado(conta, caderno), texto = textoDe(tudo, apagados);
  const coube = guarda(NOMES.caderno(conta), texto);
  if (coube && novidade) deixaEsperando(caderno, apagados);
  else vistos.set(caderno, { ...vistoPor(caderno), ...(coube ? { antes: texto, guardado: texto } : {}), ids: idsDe(caderno), apagados });
  return coube;
}

function saoDiferentes(um, outro) {
  const linhas = emLinhas(um), outras = emLinhas(outro);
  return emTexto(um.settings) !== emTexto(outro.settings) || TABELAS.some((tabela) => linhas[tabela].size !== outras[tabela].size
    || [...linhas[tabela]].some(([id, linha]) => emTexto(linha) !== emTexto(outras[tabela].get(id))));
}

/** Põe o caderno novo nesta aba. Diz se mudou algo nela. */
function recebe(caderno, novo, apagados, guardado) {
  const mudou = saoDiferentes(caderno, novo);
  if (mudou) Object.assign(caderno, novo);
  vistos.set(caderno, { antes: guardado, guardado, ids: idsDe(caderno), apagados });
  return mudou;
}

/** Outra aba guardou algo que esta ainda não mostra. */
export function temNovidades(conta, caderno) {
  const guardado = le(NOMES.caderno(conta));
  return guardado !== null && guardado !== vistoPor(caderno).guardado;
}

/** Traz para esta aba o que as outras guardaram. espera(novo) diz se ainda não dá. Diz se mudou algo nela. */
export function pegaNovidades(conta, caderno, espera) {
  if (!temNovidades(conta, caderno)) return false;
  const { tudo, apagados, guardado } = juntaComGuardado(conta, caderno);
  return !espera(tudo) && recebe(caderno, tudo, apagados, guardado);
}

/** Guarda o caderno que veio da junção com a conta e, se der, já mostra nesta aba. Devolve { coube, mudou }. */
export function trocaCaderno(conta, caderno, novo, espera) {
  const { tudo, apagados: jaApagados, guardado } = juntaComGuardado(conta, caderno), ficaram = idsDe(novo);
  const apagados = new Set([...jaApagados, ...idsDe(tudo)].filter((id) => !ficaram.has(id)));
  const texto = textoDe(novo, apagados), coube = guarda(NOMES.caderno(conta), texto);
  if (!espera(novo)) return { coube, mudou: recebe(caderno, novo, apagados, coube ? texto : guardado) };
  if (coube) deixaEsperando(caderno, apagados);
  return { coube, mudou: false };
}
