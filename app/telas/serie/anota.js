// Anota o exercício no caderno e abre o próximo.
import { estado } from '../../casca/estado.js';
import { vaiPara } from '../../casca/navegacao.js';
import { seguraToques } from '../../casca/toque-seguido.js';
import { anotaExercicio } from '../../dados/rodadas.js';
import { diaEMes } from '../../nucleo/datas.js';
import { porcento } from '../../nucleo/numeros.js';
import { diferenca, direcao } from '../../nucleo/progresso.js';
import { proximoExercicio } from '../../nucleo/rodadas.js';
import { ehLeve } from '../../nucleo/tecnicas.js';
import { ultimoRegistro } from '../../nucleo/treinos.js';
import { mostraAviso } from '../../pecas/aviso.js';
import { abreSerie, largaSerie } from './andamento.js';

function recadoDoExercicio(registro, anterior) {
  if (!anterior || ehLeve(registro)) return 'Anotado!';
  const { parte } = diferenca(registro, anterior), sentido = direcao(parte), quando = diaEMes(anterior.ts);
  if (sentido === 'up') return `Anotado! ${porcento(parte)} vs. ${quando}.`;
  if (sentido === 'down') return `Anotado. ${porcento(parte)} vs. ${quando}, bola pra frente.`;
  return `Anotado. Igual a ${quando}.`;
}

/** Anotou o último, vai para o fim do treino. Se ainda falta algum, ele abre sozinho, com o recado em cima do Kilo. */
export function anotaNoCaderno() {
  const { serie, caderno } = estado, anterior = ultimoRegistro(caderno, serie.eid);
  const { registro, rodada, treino, fechou } = anotaExercicio(serie);
  largaSerie();
  seguraToques();
  if (fechou) {
    vaiPara({ nome: 'fim', wid: treino.id, sid: rodada.id, acabou: true });
    return;
  }
  abreSerie(treino.id, proximoExercicio(caderno, treino, rodada).id);
  mostraAviso(recadoDoExercicio(registro, anterior), document.querySelector('#app .kilo'));
}
