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

/** A meta com prazo tem id. Se ela foi encerrada ou trocada lá, o que mudou aqui na antiga não a traz de volta. */
const saiuLa = (meu, antes, outro) => Boolean(meu?.id) && meu.id === antes?.id && meu.id !== outro?.id;

/** A escolha que guarda a hora, como a meta da água: vale a última que a pessoa fez, em qualquer aparelho. */
const temHora = (um, outro) => Boolean(um?.quando && outro?.quando);

/** O hábito que a pessoa apagou, em qualquer aparelho, fica apagado: mudar ele em outro não o traz de volta. */
const oApagado = (um, outro) => [um, outro].find((valor) => valor?.apagado === true);

/**
 * Junta um por um: o que mudou aqui desde antes ganha, e no resto valem os outros. As metas e os deloads se juntam semana por semana,
 * e a mesma meta com prazo campo por campo, para quem escolhe em dois aparelhos ou em duas abas não perder nenhuma escolha.
 */
export function juntaEscolhas(daqui, antes, outros) {
  const juntas = { ...daqui, ...outros };
  for (const [nome, valor] of Object.entries(daqui)) {
    if (saiuLa(valor, antes?.[nome], outros[nome])) continue;
    const apagado = oApagado(valor, outros[nome]);
    if (apagado) juntas[nome] = apagado;
    else if (temHora(valor, outros[nome])) juntas[nome] = valor.quando > outros[nome].quando ? valor : outros[nome];
    else if (ehGrupo(valor) && ehGrupo(outros[nome]) && valor.id === outros[nome].id) juntas[nome] = juntaEscolhas(valor, antes?.[nome], outros[nome]);
    else if (emTexto(valor) !== emTexto(antes?.[nome])) juntas[nome] = valor;
  }
  return juntas;
}

/** Sem a cópia não dá para saber o que mudou aqui: valem os ajustes da conta, se ela tem algum. */
export const juntaAjustes = (daqui, daNuvem, copia) => juntaEscolhas(daqui, copia == null ? daqui : JSON.parse(copia), daNuvem);
