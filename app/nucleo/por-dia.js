// O que se anota por dia, em qualquer cuidado: { '2026-10-24': { id: anotação } }. Cada anotação guarda quando mudou.

/** A mudança é sempre mais nova que a de antes, mesmo que o relógio volte. */
export const maisNovaQue = (antes, agora) => Math.max(agora, (antes?.quando ?? 0) + 1);

/** Junta dia por dia e id por id. juntaUma(uma, outra) escolhe entre as duas anotações do mesmo id. */
export function juntaPorDia(umas = {}, outras = {}, juntaUma) {
  const juntas = { ...umas };
  for (const [dia, anotacoes] of Object.entries(outras)) {
    juntas[dia] = { ...umas[dia] };
    for (const [id, anotacao] of Object.entries(anotacoes || {})) juntas[dia][id] = juntaUma(juntas[dia][id], anotacao);
  }
  return juntas;
}
