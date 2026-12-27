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

const saoDiferentes = (juntas, daqui) =>
  juntas.size !== daqui.size || [...juntas].some(([id, linha]) => emTexto(daqui.get(id)) !== emTexto(linha));

/** Recebe as linhas daqui, as da nuvem e a cópia. Devolve as linhas juntas e a cópia nova. */
export function juntaLinhas(daqui, daNuvem, copia) {
  const juntas = {}, copiaNova = {};
  let mudou = false, contaVazia = true;
  for (const tabela of TABELAS) {
    const recebidas = new Map(daNuvem[tabela].map((linha) => [linha.id, NO_MOLDE[tabela](linha)]));
    if (recebidas.size) contaVazia = false;
    juntas[tabela] = juntaTabela(daqui[tabela], recebidas, copia[tabela] || {});
    copiaNova[tabela] = Object.fromEntries([...recebidas].map(([id, linha]) => [id, emTexto(linha)]));
    if (saoDiferentes(juntas[tabela], daqui[tabela])) mudou = true;
  }
  for (const [id, exercicio] of juntas.exercises) if (!juntas.workouts.has(exercicio.workout_id)) juntas.exercises.delete(id);
  return { juntas, copiaNova, mudou, contaVazia };
}

/** Os ajustes da conta valem, a não ser que a pessoa tenha mudado aqui depois da última troca. */
export function juntaAjustes(daqui, daNuvem, copia) {
  const temNaNuvem = Object.keys(daNuvem).length > 0;
  const mudouAqui = copia == null ? !temNaNuvem : emTexto(daqui) !== copia;
  return mudouAqui ? daqui : { ...daqui, ...daNuvem };
}
