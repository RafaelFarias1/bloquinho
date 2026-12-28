// A cara do Kilo, agora e nos dias que já passaram: junta a água, a comida e o sono. Sai do que já foi anotado e não guarda nada.
import { aguaDoDia, aguaLigada, coposQueFaltam } from './agua.js';
import { cansacoDeHoje } from './cansaco.js';
import { boasDoDia, comidaDoDia, comidaLigada } from './comida.js';
import { chaveDoDia } from './datas.js';
import { rodadaFeitaHoje } from './destaque.js';
import { anotouAlgo, temTreinoAberto } from './dia.js';
import { refeicaoDaFome } from './fome.js';
import { sonoLigado } from './hora-de-dormir.js';
import { pertoDaHoraDoTreino } from './hora-do-treino.js';
import { rodadasFeitas } from './rodadas.js';
import { sonoDoDia } from './sono.js';

/** Quem nunca treinou vê sempre o treino primeiro. Depois do treino feito, ele não disputa mais o botão. */
const oTreinoVemPrimeiro = (caderno, agora) => !rodadaFeitaHoje(caderno, agora) && (!rodadasFeitas(caderno).length || pertoDaHoraDoTreino(caderno, agora));

const faltas = ({ sede, fome, sono }) => [sede && 'sede', fome && 'fome', sono && 'sono'].filter(Boolean).join('-e-');

/**
 * falta diz o que deixa o Kilo mal, como 'sede', 'fome-e-sono' ou 'sede-e-fome-e-sono', e fica '' se nada falta. copos, refeicao e cansaco são o detalhe de cada um.
 * botao é o cuidado que fica com o botão grande, 'agua' ou 'comida', ou null se ele é do treino. forte é tudo em ordem, com algo anotado hoje.
 * Com um treino aberto, a cara não muda.
 */
export function caraDoDia(caderno, agora) {
  if (temTreinoAberto(caderno)) return { falta: '', copos: 0, refeicao: null, cansaco: null, botao: null, forte: false };
  const copos = coposQueFaltam(caderno, agora), refeicao = refeicaoDaFome(caderno, agora), cansaco = cansacoDeHoje(caderno, agora);
  const falta = faltas({ sede: copos, fome: refeicao, sono: cansaco });
  const cuidado = (copos && 'agua') || (refeicao && 'comida') || null;
  return { falta, copos, refeicao, cansaco, botao: oTreinoVemPrimeiro(caderno, agora) ? null : cuidado, forte: !falta && anotouAlgo(caderno, chaveDoDia(agora)) };
}

const RUINS_PARA_A_FOME = 2;

/** A cara de um dia que já passou: { falta, forte }. Só falta o que foi anotado e ficou abaixo da meta. A fome pede 2 refeições anotadas que não foram boas. */
export function caraDoDiaPassado(caderno, dia) {
  const agua = aguaDoDia(caderno, dia), sono = sonoDoDia(caderno, dia);
  const falta = faltas({
    sede: aguaLigada(caderno) && agua.copos > 0 && agua.parte < 1,
    fome: comidaLigada(caderno) && comidaDoDia(caderno, dia).anotadas - boasDoDia(caderno, dia) >= RUINS_PARA_A_FOME,
    sono: sonoLigado(caderno) && sono.anotou && sono.parte < 1,
  });
  return { falta, forte: !falta && anotouAlgo(caderno, dia) };
}
