// O que a tela Hoje mostra em cada momento do dia.
import { aguaDoDia, aguaLigada } from './agua.js';
import { comidaDoDia, comidaLigada } from './comida.js';
import { chaveDoDia } from './datas.js';
import { ehPrimeiroDia, rodadaFeitaHoje } from './destaque.js';
import { ehHoraDeDeitar, sonoLigado } from './hora-de-dormir.js';
import { jaDeu } from './hora-do-dia.js';
import { lista, maiuscula } from './palavras.js';
import { ehAvulsa } from './rodadas.js';
import { sonoDoDia } from './sono.js';

const MEIO_DIA = 12;

export const temTreinoAberto = ({ sessions }) => sessions.some((rodada) => !rodada.closedAt && !ehAvulsa(rodada));

/** O primeiro copo vem antes do treino, para quem já tem treino e ainda não começou o dia. */
const faltaOPrimeiroCopo = (caderno, agora) => !jaDeu(caderno, MEIO_DIA, agora) && aguaLigada(caderno) && caderno.workouts.length > 0 && !ehPrimeiroDia(caderno)
  && !aguaDoDia(caderno, chaveDoDia(agora)).copos && !temTreinoAberto(caderno);

/** Os cuidados que a pessoa ligou, se ela já anotou algo de hoje em cada um e se ele já está em dia: a meta de água, as 4 refeições com qualquer resposta e um sono de qualquer tamanho. */
function cuidadosLigados(caderno, agora) {
  const hoje = chaveDoDia(agora), agua = aguaDoDia(caderno, hoje), comida = comidaDoDia(caderno, hoje), sono = sonoDoDia(caderno, hoje);
  return [
    { nome: 'água', ligado: aguaLigada(caderno), anotou: agua.copos > 0, emDia: agua.parte === 1 },
    { nome: 'comida', ligado: comidaLigada(caderno), anotou: comida.anotadas > 0, emDia: comida.parte === 1 },
    { nome: 'sono', ligado: sonoLigado(caderno), anotou: sono.anotou, emDia: sono.anotou },
  ].filter(({ ligado }) => ligado);
}

export const anotouAlgo = (caderno, agora) => cuidadosLigados(caderno, agora).some(({ anotou }) => anotou);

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
