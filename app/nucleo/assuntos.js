// Os quatro assuntos do Calendário, e o que enche cada um num dia: treino, água, comida e sono. O sono e a água pedem a meta inteira, a que valia naquele dia.
import { aguaDoDia, aguaLigada } from './agua.js';
import { domingoDe } from './calendario.js';
import { comidaDoDia, comidaEncheu, comidaLigada } from './comida.js';
import { dataDaChave } from './datas.js';
import { sonoLigado } from './hora-de-dormir.js';
import { diasTreinados } from './rodadas.js';
import { sonoPorDia } from './sono.js';

/** O caderno com os treinos e os sonos já separados por dia. Quem olha muitos dias faz isto uma vez só. */
export const separaPorDia = (caderno) => ({ caderno, treinados: diasTreinados(caderno), sonos: sonoPorDia(caderno) });

/** Na ordem da tela, que também desempata. encheu(separado, dia) diz se a parte do dia está cheia, e anotados(separado) são os dias com algo anotado. Qualquer atividade enche o treino. */
const ASSUNTOS = [
  { id: 'treino', nome: 'Treino', ligado: () => true, encheu: ({ treinados }, dia) => treinados.has(dia), anotados: ({ treinados }) => [...treinados.keys()] },
  {
    id: 'agua', nome: 'Água', ligado: aguaLigada, encheu: ({ caderno }, dia) => aguaDoDia(caderno, dia).parte === 1,
    anotados: ({ caderno }) => Object.keys(caderno.cuidados || {}).filter((dia) => aguaDoDia(caderno, dia).copos),
  },
  {
    id: 'comida', nome: 'Comida', ligado: comidaLigada, encheu: ({ caderno }, dia) => comidaEncheu(caderno, dia),
    anotados: ({ caderno }) => Object.keys(caderno.comidas || {}).filter((dia) => comidaDoDia(caderno, dia).anotadas),
  },
  { id: 'sono', nome: 'Sono', ligado: sonoLigado, encheu: ({ sonos }, dia) => sonos.get(dia)?.parte === 1, anotados: ({ sonos }) => [...sonos.keys()] },
];

/** O que está desligado some do anel, da semana e dos filtros, também nos dias passados. */
export const assuntosLigados = (caderno) => ASSUNTOS.filter(({ ligado }) => ligado(caderno));

/** Mais dias que em qualquer outra semana da pessoa. Na primeira dela não tem com o que comparar. Antes de os cuidados chegarem inteiros da conta, ninguém sabe. */
function ehRecorde(separado, { assunto, dias }, semana) {
  if (assunto.id !== 'treino' && !separado.caderno.veioTudo) return false;
  const deOutra = (dia) => dia < semana[0] || dia > semana.at(-1), porSemana = new Map();
  if (!ASSUNTOS.some(({ anotados }) => anotados(separado).some(deOutra))) return false;
  for (const dia of assunto.anotados(separado).filter((um) => deOutra(um) && assunto.encheu(separado, um))) {
    const domingo = domingoDe(dataDaChave(dia));
    porSemana.set(domingo, (porSemana.get(domingo) || 0) + 1);
  }
  return dias > Math.max(0, ...porSemana.values());
}

/** O assunto ligado que encheu em mais dias desta semana: { assunto, dias, recorde }. semana são os sete dias dela, no formato guardado. */
export function destaqueDaSemana(separado, semana) {
  const contas = assuntosLigados(separado.caderno).map((assunto) => ({ assunto, dias: semana.filter((dia) => assunto.encheu(separado, dia)).length }));
  const maior = contas.reduce((um, outro) => (outro.dias > um.dias ? outro : um));
  return { ...maior, recorde: maior.dias > 0 && ehRecorde(separado, maior, semana) };
}
