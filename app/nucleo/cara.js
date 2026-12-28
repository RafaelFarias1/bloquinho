// A cara do Kilo na tela Hoje: junta a água, a comida e o sono. Sai do que já foi anotado e não guarda nada.
import { coposQueFaltam } from './agua.js';
import { cansacoDeHoje } from './cansaco.js';
import { rodadaFeitaHoje } from './destaque.js';
import { anotouAlgo, temTreinoAberto } from './dia.js';
import { refeicaoDaFome } from './fome.js';
import { pertoDaHoraDoTreino } from './hora-do-treino.js';
import { rodadasFeitas } from './rodadas.js';

/** Quem nunca treinou vê sempre o treino primeiro. Depois do treino feito, ele não disputa mais o botão. */
const oTreinoVemPrimeiro = (caderno, agora) => !rodadaFeitaHoje(caderno, agora) && (!rodadasFeitas(caderno).length || pertoDaHoraDoTreino(caderno, agora));

/**
 * falta diz o que deixa o Kilo mal, como 'sede', 'fome-e-sono' ou 'sede-e-fome-e-sono', e fica '' se nada falta. copos, refeicao e cansaco são o detalhe de cada um.
 * botao é o cuidado que fica com o botão grande, 'agua' ou 'comida', ou null se ele é do treino. forte é tudo em ordem, com algo anotado hoje.
 * Com um treino aberto, a cara não muda.
 */
export function caraDoDia(caderno, agora) {
  if (temTreinoAberto(caderno)) return { falta: '', copos: 0, refeicao: null, cansaco: null, botao: null, forte: false };
  const copos = coposQueFaltam(caderno, agora), refeicao = refeicaoDaFome(caderno, agora), cansaco = cansacoDeHoje(caderno, agora);
  const falta = [copos && 'sede', refeicao && 'fome', cansaco && 'sono'].filter(Boolean).join('-e-');
  const cuidado = (copos && 'agua') || (refeicao && 'comida') || null;
  return { falta, copos, refeicao, cansaco, botao: oTreinoVemPrimeiro(caderno, agora) ? null : cuidado, forte: !falta && anotouAlgo(caderno, agora) };
}
