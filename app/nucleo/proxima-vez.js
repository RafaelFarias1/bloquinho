// O que a pessoa vai pôr de peso na próxima vez, exercício por exercício.
import { ehLeve } from './tecnicas.js';

/** Separa os registros de uma rodada em sobem, ficam e baixam. Cardio, exercício sem peso e treino leve não entram. */
export function cargasDaProximaVez(registros) {
  const cargas = { sobem: [], ficam: [], baixam: [] };
  for (const registro of registros) {
    const { name, tech, load, next } = registro;
    if (tech === 'time' || !load || ehLeve(registro)) continue;
    const para = next ?? load, lista = para > load ? 'sobem' : para < load ? 'baixam' : 'ficam';
    cargas[lista].push({ nome: name || 'Exercício', de: load, para });
  }
  return cargas;
}
