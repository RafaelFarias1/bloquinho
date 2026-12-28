// O que a tela Hoje mostra em cada momento do dia.
import { aguaDoDia, aguaLigada } from './agua.js';
import { chaveDoDia } from './datas.js';
import { ehPrimeiroDia, rodadaFeitaHoje } from './destaque.js';
import { ehAvulsa } from './rodadas.js';

const MEIO_DIA = 12;

/** settings.sempreDeManha é da demonstração da manhã, que abre no mesmo ponto a qualquer hora. */
const ehDeManha = ({ settings }, agora) => Boolean(settings.sempreDeManha) || new Date(agora).getHours() < MEIO_DIA;

/** O primeiro copo vem antes do treino, para quem já tem treino e ainda não começou o dia. */
const faltaOPrimeiroCopo = (caderno, agora) => ehDeManha(caderno, agora) && aguaLigada(caderno) && caderno.workouts.length > 0 && !ehPrimeiroDia(caderno)
  && !aguaDoDia(caderno, chaveDoDia(agora)).copos && !caderno.sessions.some((rodada) => !rodada.closedAt && !ehAvulsa(rodada));

/** manha, treino, feito ou completo. */
export function momentoDoDia(caderno, agora) {
  if (rodadaFeitaHoje(caderno, agora)) return aguaLigada(caderno) && aguaDoDia(caderno, chaveDoDia(agora)).parte === 1 ? 'completo' : 'feito';
  return faltaOPrimeiroCopo(caderno, agora) ? 'manha' : 'treino';
}
