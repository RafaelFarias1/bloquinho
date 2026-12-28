// A fome do Kilo: vale só a última refeição que já devia ter acontecido.
import { REFEICOES, anotada, comidaDoDia, comidaLigada } from './comida.js';
import { chaveDoDia } from './datas.js';
import { jaDeu } from './hora-do-dia.js';
import { ultimosDias } from './sono.js';

/** Até que horas cada refeição pode esperar, na ordem de REFEICOES. */
const ATE = [11, 15, 18, 22];

/** "Não comi" e a lista da dieta sem nada marcado não matam a fome. */
const comeu = ({ como, lista, outra }) => (lista ? Boolean(outra) || lista.some(({ comi }) => comi) : como !== 'nada');

/** A refeição que mata a fome agora, ou null se ele não está com fome. É a desta hora ou, se a pessoa já disse que não comeu nela, a seguinte. Quem passou 7 dias sem anotar não é cobrado. */
export function refeicaoDaFome(caderno, agora) {
  const hoje = chaveDoDia(agora), devia = ATE.filter((ate) => jaDeu(caderno, ate, agora)).length - 1;
  if (devia < 0 || !comidaLigada(caderno) || !ultimosDias(agora).some((dia) => comidaDoDia(caderno, dia).anotadas)) return null;
  const doDia = REFEICOES.map(({ id }) => anotada(caderno, hoje, id)), semMaisNenhuma = Boolean(doDia.at(-1));
  if (semMaisNenhuma || doDia.slice(devia).some((refeicao) => refeicao && comeu(refeicao))) return null;
  const destaHora = Math.min(devia + 1, REFEICOES.length - 1);
  return REFEICOES.find((_, i) => i >= destaHora && !doDia[i]);
}
