// A cópia das linhas que a conta confirmou por último, guardada no aparelho.
// Linha que está nela e não está no caderno é linha que a pessoa apagou aqui. Isso só vale se o caderno foi guardado antes dela.
import { NOMES, apaga, guarda, leObjeto } from './aparelho.js';
import { TABELAS, emLinhas, emTexto } from './linhas.js';

// tenant, rows e settings são os nomes guardados, por isso não mudam
const emBranco = () => ({ v: 1, tenant: null, rows: { workouts: {}, exercises: {}, sessions: {}, exercise_logs: {} }, settings: null });

/** Um número curto que muda quando as linhas mudam. */
function seloDe(rows) {
  const texto = emTexto(rows);
  let selo = 7;
  for (let i = 0; i < texto.length; i++) selo = (selo * 31 + texto.charCodeAt(i)) >>> 0;
  return selo;
}

/** Tira da cópia o que não está no caderno. Assim o app não apaga nada na conta: o que falta aqui volta de lá. */
function tiraOQueFalta(rows, caderno) {
  const linhas = emLinhas(caderno);
  for (const tabela of TABELAS) {
    for (const id of Object.keys(rows[tabela])) if (!linhas[tabela].has(id)) delete rows[tabela][id];
  }
}

/**
 * A versão anterior guardava a cópia mesmo quando o caderno não cabia no aparelho, e não punha o selo.
 * Sem o selo certo não dá para saber se a pessoa apagou o que falta no caderno.
 */
export function leCopia(conta, caderno) {
  const guardada = leObjeto(NOMES.nuvem(conta));
  if (guardada?.v !== 1) return emBranco();
  if (guardada.selo !== seloDe(guardada.rows)) tiraOQueFalta(guardada.rows, caderno);
  return guardada;
}

/** Só depois de guardar o caderno. */
export const guardaCopia = (conta, copia) => guarda(NOMES.nuvem(conta), { ...copia, selo: seloDe(copia.rows) });

export const esqueceCopia = (conta) => apaga(NOMES.nuvem(conta));
