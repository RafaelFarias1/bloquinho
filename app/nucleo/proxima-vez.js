// O que a pessoa vai pôr de peso na próxima vez, exercício por exercício.

/** Separa os registros de uma rodada em sobem, ficam e baixam. Cardio e exercício sem peso não entram. */
export function cargasDaProximaVez(registros) {
  const cargas = { sobem: [], ficam: [], baixam: [] };
  for (const { name, tech, load, next } of registros) {
    if (tech === 'time' || !load) continue;
    const para = next ?? load, lista = para > load ? 'sobem' : para < load ? 'baixam' : 'ficam';
    cargas[lista].push({ nome: name || 'Exercício', de: load, para });
  }
  return cargas;
}
