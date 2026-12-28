// O que a tela Hoje mostra em cada momento do dia.
import { aguaDoDia, aguaLigada } from './agua.js';
import { comidaDoDia, comidaLigada } from './comida.js';
import { chaveDoDia } from './datas.js';
import { ehPrimeiroDia, rodadaFeitaHoje } from './destaque.js';
import { ehHoraDeDeitar, sonoLigado } from './hora-de-dormir.js';
import { lista, maiuscula } from './palavras.js';
import { ehAvulsa } from './rodadas.js';
import { sonoDoDia } from './sono.js';

const MEIO_DIA = 12;

/** settings.sempreDeManha é da demonstração da manhã, que abre no mesmo ponto a qualquer hora. */
const ehDeManha = ({ settings }, agora) => Boolean(settings.sempreDeManha) || new Date(agora).getHours() < MEIO_DIA;

const temTreinoAberto = ({ sessions }) => sessions.some((rodada) => !rodada.closedAt && !ehAvulsa(rodada));

/** O primeiro copo vem antes do treino, para quem já tem treino e ainda não começou o dia. */
const faltaOPrimeiroCopo = (caderno, agora) => ehDeManha(caderno, agora) && aguaLigada(caderno) && caderno.workouts.length > 0 && !ehPrimeiroDia(caderno)
  && !aguaDoDia(caderno, chaveDoDia(agora)).copos && !temTreinoAberto(caderno);

/** Os cuidados que a pessoa ligou, e se cada um já está em dia: a meta de água, as 4 refeições com qualquer resposta e um sono de qualquer tamanho. */
function cuidadosLigados(caderno, agora) {
  const hoje = chaveDoDia(agora);
  return [
    { nome: 'água', ligado: aguaLigada(caderno), emDia: aguaDoDia(caderno, hoje).parte === 1 },
    { nome: 'comida', ligado: comidaLigada(caderno), emDia: comidaDoDia(caderno, hoje).parte === 1 },
    { nome: 'sono', ligado: sonoLigado(caderno), emDia: sonoDoDia(caderno, hoje).anotou },
  ].filter(({ ligado }) => ligado);
}

/** Um treino da lista e tudo o que está ligado em dia. Sem nada ligado, fica a tela de treino feito. */
export function diaCompleto(caderno, agora) {
  const cuidados = cuidadosLigados(caderno, agora);
  return Boolean(rodadaFeitaHoje(caderno, agora)) && cuidados.length > 0 && cuidados.every(({ emDia }) => emDia);
}

/** "Treino, água, comida e sono.", só com o que está ligado. */
export const oQueCompletou = (caderno, agora) => `${maiuscula(lista(['treino', ...cuidadosLigados(caderno, agora).map(({ nome }) => nome)]))}.`;

/** noite, manha, treino, feito ou completo. */
export function momentoDoDia(caderno, agora) {
  if (ehHoraDeDeitar(caderno, agora) && !temTreinoAberto(caderno)) return 'noite';
  if (rodadaFeitaHoje(caderno, agora)) return diaCompleto(caderno, agora) ? 'completo' : 'feito';
  return faltaOPrimeiroCopo(caderno, agora) ? 'manha' : 'treino';
}
