// O que a tela Hoje mostra em cada momento do dia.
import { aguaDoDia, aguaLigada } from './agua.js';
import { chaveDoDia } from './datas.js';
import { ehPrimeiroDia, rodadaFeitaHoje } from './destaque.js';
import { ehHoraDeDeitar, sonoLigado } from './hora-de-dormir.js';
import { ehAvulsa } from './rodadas.js';
import { sonoDoDia } from './sono.js';

const MEIO_DIA = 12;

/** settings.sempreDeManha é da demonstração da manhã, que abre no mesmo ponto a qualquer hora. */
const ehDeManha = ({ settings }, agora) => Boolean(settings.sempreDeManha) || new Date(agora).getHours() < MEIO_DIA;

const temTreinoAberto = ({ sessions }) => sessions.some((rodada) => !rodada.closedAt && !ehAvulsa(rodada));

/** O primeiro copo vem antes do treino, para quem já tem treino e ainda não começou o dia. */
const faltaOPrimeiroCopo = (caderno, agora) => ehDeManha(caderno, agora) && aguaLigada(caderno) && caderno.workouts.length > 0 && !ehPrimeiroDia(caderno)
  && !aguaDoDia(caderno, chaveDoDia(agora)).copos && !temTreinoAberto(caderno);

/** Um treino da lista, a meta de água e, com o Sono ligado, um sono anotado, de qualquer tamanho. */
export function diaCompleto(caderno, agora) {
  const hoje = chaveDoDia(agora);
  return Boolean(rodadaFeitaHoje(caderno, agora)) && aguaLigada(caderno) && aguaDoDia(caderno, hoje).parte === 1 && (!sonoLigado(caderno) || sonoDoDia(caderno, hoje).anotou);
}

/** noite, manha, treino, feito ou completo. */
export function momentoDoDia(caderno, agora) {
  if (ehHoraDeDeitar(caderno, agora) && !temTreinoAberto(caderno)) return 'noite';
  if (rodadaFeitaHoje(caderno, agora)) return diaCompleto(caderno, agora) ? 'completo' : 'feito';
  return faltaOPrimeiroCopo(caderno, agora) ? 'manha' : 'treino';
}
