// Anota o exercício no caderno e conta como foi.
import { depoisDeDesenhar } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { comemoraFim } from '../../casca/fim-do-treino.js';
import { anotaExercicio } from '../../dados/rodadas.js';
import { comparaRodada } from '../../nucleo/comparacao.js';
import { diaEMes } from '../../nucleo/datas.js';
import { porcento } from '../../nucleo/numeros.js';
import { diferenca, direcao } from '../../nucleo/progresso.js';
import { ultimoRegistro } from '../../nucleo/treinos.js';
import { mostraAviso } from '../../pecas/aviso.js';
import { largaSerie } from './andamento.js';

function recadoDoTreino({ treino, rodada }) {
  const comparacao = comparaRodada(estado.caderno, treino, rodada);
  const progrediu = comparacao?.parte != null && direcao(comparacao.parte) === 'up';
  return progrediu ? `Treino fechado! ${porcento(comparacao.parte)} vs. o treino anterior.` : 'Treino fechado! Tudo anotado.';
}

function recadoDoExercicio(registro, anterior) {
  if (!anterior) return 'Anotado no caderno.';
  const { parte } = diferenca(registro, anterior), sentido = direcao(parte), quando = diaEMes(anterior.ts);
  if (sentido === 'up') return `Anotado! ${porcento(parte)} vs. ${quando}.`;
  if (sentido === 'down') return `Anotado. ${porcento(parte)} vs. ${quando}, bola pra frente.`;
  return `Anotado. Igual a ${quando}.`;
}

export function anotaNoCaderno() {
  const { serie, caderno, recente } = estado;
  if (!serie) return; // tocou duas vezes enquanto a folha virava
  const anterior = ultimoRegistro(caderno, serie.eid);
  const anotado = anotaExercicio(serie);
  recente.feito = serie.eid;
  if (anotado.fechou) comemoraFim(anotado.rodada, { quadro: 450, motivo: 1300 });
  depoisDeDesenhar(() => { recente.feito = null; });
  largaSerie();
  mostraAviso(anotado.fechou ? recadoDoTreino(anotado) : recadoDoExercicio(anotado.registro, anterior));
}
