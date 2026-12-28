// Junta o caderno do aparelho com o que veio da conta.
// A cópia é a última versão que a nuvem confirmou. O que difere dela é o que a pessoa mudou aqui.
import { NO_MOLDE, TABELAS, emTexto } from './linhas.js';

/** Mexido aqui ganha. Apagado aqui some, e apagado em outro aparelho também. */
function juntaTabela(daqui, daNuvem, copia) {
  const juntas = new Map();
  for (const [id, linha] of daNuvem) {
    const minha = daqui.get(id);
    if (!minha && copia[id] !== undefined) continue; // apagado aqui, falta apagar lá
    juntas.set(id, minha && emTexto(minha) !== copia[id] ? minha : linha);
  }
  for (const [id, minha] of daqui) {
    if (daNuvem.has(id)) continue;
    if (copia[id] !== undefined && emTexto(minha) === copia[id]) continue; // apagado em outro aparelho
    juntas.set(id, minha); // novo aqui
  }
  return juntas;
}

/** Recebe as linhas daqui, as da nuvem e a cópia. Devolve as linhas juntas e a cópia nova. */
export function juntaLinhas(daqui, daNuvem, copia) {
  const juntas = {}, copiaNova = {};
  let contaVazia = true;
  for (const tabela of TABELAS) {
    const recebidas = new Map(daNuvem[tabela].map((linha) => [linha.id, NO_MOLDE[tabela](linha)]));
    if (recebidas.size) contaVazia = false;
    juntas[tabela] = juntaTabela(daqui[tabela], recebidas, copia[tabela] || {});
    copiaNova[tabela] = Object.fromEntries([...recebidas].map(([id, linha]) => [id, emTexto(linha)]));
  }
  for (const [id, exercicio] of juntas.exercises) if (!juntas.workouts.has(exercicio.workout_id)) juntas.exercises.delete(id);
  return { juntas, copiaNova, contaVazia };
}

const ehGrupo = (valor) => Boolean(valor) && typeof valor === 'object' && !Array.isArray(valor);

/**
 * Junta um por um: o que mudou aqui desde antes ganha, e no resto valem os outros. As metas e os deloads se juntam semana por semana,
 * para quem escolhe em dois aparelhos ou em duas abas não perder nenhuma escolha.
 */
export function juntaEscolhas(daqui, antes, outros) {
  const juntas = { ...daqui, ...outros };
  for (const [nome, valor] of Object.entries(daqui)) {
    if (ehGrupo(valor) && ehGrupo(outros[nome])) juntas[nome] = juntaEscolhas(valor, antes?.[nome], outros[nome]);
    else if (emTexto(valor) !== emTexto(antes?.[nome])) juntas[nome] = valor;
  }
  return juntas;
}

/** Sem a cópia não dá para saber o que mudou aqui: valem os ajustes da conta, se ela tem algum. */
export const juntaAjustes = (daqui, daNuvem, copia) => juntaEscolhas(daqui, copia == null ? daqui : JSON.parse(copia), daNuvem);
