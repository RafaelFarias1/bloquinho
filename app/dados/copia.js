// A cópia das linhas que a conta confirmou por último, guardada no aparelho.
// Linha que está nela, falta no caderno e está anotada nele como apagada ainda precisa sair da conta. As outras que faltam voltam de lá.
import { NOMES, apaga, guarda, le, leObjeto } from './aparelho.js';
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
function leGuardada(conta, caderno) {
  const guardada = leObjeto(NOMES.nuvem(conta));
  if (guardada?.v !== 1) return emBranco();
  if (guardada.selo !== seloDe(guardada.rows)) tiraOQueFalta(guardada.rows, caderno);
  return guardada;
}

/** Devolve { copia, texto }. ultima é a que esta aba já tem: ela vale até outra aba guardar uma mais nova. */
export function leCopia(conta, caderno, ultima = null) {
  const texto = le(NOMES.nuvem(conta));
  return ultima?.texto === texto ? ultima : { copia: leGuardada(conta, caderno), texto };
}

/** Só depois de guardar o caderno. Devolve como leCopia. */
export function guardaCopia(conta, copia) {
  guarda(NOMES.nuvem(conta), { ...copia, selo: seloDe(copia.rows) });
  return { copia, texto: le(NOMES.nuvem(conta)) };
}

/**
 * As linhas da cópia que servem para juntar o que veio da conta: antes é a cópia do começo da busca, e agora a do fim.
 * O que outra aba subiu ou apagou no meio pode não ter vindo na busca, então não conta como apagado em outro aparelho.
 * O que falta no caderno sem ninguém ter apagado também fica de fora: para o app é novo na conta, e desce.
 */
export const paraJuntar = (antes, agora, linhas, apagados) => Object.fromEntries(TABELAS.map((tabela) => {
  const juntas = Object.entries({ ...agora[tabela], ...antes[tabela] });
  return [tabela, Object.fromEntries(juntas.filter(([id]) => (linhas[tabela].has(id) ? antes[tabela][id] === agora[tabela][id] : apagados.has(id))))];
}));

export const esqueceCopia = (conta) => apaga(NOMES.nuvem(conta));
