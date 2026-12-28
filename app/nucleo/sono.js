// Os sonos anotados: juntar o que veio de dois lugares, a lista dos últimos dias e o total de cada dia.
// caderno.sonos tem um por id: { dia, deitou, meta, quando, como, respondeu } e um destes:
// ate, a hora em que a pessoa quer acordar, enquanto ela dorme; acordou; ou semHora, se ela não lembra a que horas acordou.
// dia é a linha da conta em que o sono mora, e não muda nunca. O dia em que ele conta é outro: veja diaDoSono.
// quando é a última vez que as horas mudaram, e respondeu a última vez que a pessoa disse como acordou. O apagado fica só com { dia, apagado }.
import { chaveDoDia, dataDaChave } from './datas.js';
import { MINUTO, foiCochilo, metaDoSono, noMinuto, planoDoSono } from './hora-de-dormir.js';

export const COMO_ACORDOU = [['novo', 'Novo'], ['normal', 'Normal'], ['moido', 'Moído']];
export const DIAS_DA_LISTA = 7;

/** O dia a tantos dias de outro: somaDias('2026-10-24', -1) é ontem. */
export function somaDias(dia, quantos) {
  const data = dataDaChave(dia);
  data.setDate(data.getDate() + quantos);
  return chaveDoDia(data);
}

/** Hoje e os seis dias antes, do mais novo para o mais velho. */
export const ultimosDias = (agora) => Array.from({ length: DIAS_DA_LISTA }, (_, i) => somaDias(chaveDoDia(agora), -i));

const maisNovo = (um, outro, quando) => (outro[quando] > um[quando] || (outro[quando] === um[quando] && (outro.acordou || 0) > (um.acordou || 0)) ? outro : um);

/** O mesmo sono, mudado em dois lugares: valem as últimas horas e a última resposta. Apagado em um, fica apagado. */
export function juntaSono(um, outro) {
  if (!um || !outro) return um || outro;
  if (um.apagado || outro.apagado) return um.apagado ? um : outro;
  const { como, respondeu } = maisNovo(um, outro, 'respondeu');
  return { ...maisNovo(um, outro, 'quando'), como, respondeu };
}

export function juntaSonos(uns = {}, outros = {}) {
  const juntos = { ...uns };
  for (const [id, sono] of Object.entries(outros)) juntos[id] = juntaSono(uns[id], sono);
  return juntos;
}

/** O sono que começa, com hora para acordar, ou o que já acabou. horas é { deitou, ate } ou { deitou, acordou }. */
export const montaSono = (caderno, horas, agora) =>
  ({ dia: chaveDoDia(horas.deitou), meta: metaDoSono(caderno, chaveDoDia(horas.acordou ?? agora)), ...horas, quando: agora, como: null, respondeu: 0 });

/** Muda as horas: { deitou, acordou } ou { deitou, semHora }. A mudança é sempre mais nova que a de antes, mesmo que o relógio volte. */
export const trocaHoras = ({ dia, meta, como, respondeu, quando }, horas, agora) => ({ dia, meta, como, respondeu, ...horas, quando: Math.max(agora, quando + 1) });
/** como é um de COMO_ACORDOU, ou null para tirar a resposta. */
export const responde = (sono, como, agora) => ({ ...sono, como, respondeu: Math.max(agora, sono.respondeu + 1) });
export const semNada = ({ dia }) => ({ dia, apagado: true });

/** A noite conta no dia em que a pessoa acordou. A que não tem hora de acordar aparece no dia em que ela deitou. */
export const diaDoSono = ({ deitou, acordou }) => chaveDoDia(acordou ?? deitou);
const todos = ({ sonos = {} }) => Object.entries(sonos).filter(([, { apagado }]) => !apagado).map(([id, sono]) => ({ id, ...sono }));
const oUltimoAntes = (a, b) => b.deitou - a.deitou;

/** Os sonos que esperam o "Acordei!", o último primeiro. São mais de um só se dois aparelhos marcaram sem internet. */
export function sonosAbertos(caderno, agora) {
  const desde = ultimosDias(agora).at(-1);
  return todos(caderno).filter((sono) => !sono.acordou && !sono.semHora && diaDoSono(sono) >= desde).sort(oUltimoAntes);
}
/** Dos abertos, os que são a mesma noite do último: ainda não era hora de acordar deles quando ele começou. */
export const daUltimaNoite = (abertos) => abertos.filter(({ ate }) => ate > abertos[0].deitou);
export const passouDaHora = ({ ate }, agora) => agora >= ate;

/** Os minutos dormidos. O tempo que dois sonos repetem conta uma vez só. */
export function minutosDe(sonos) {
  let soma = 0, ate = 0;
  for (const { deitou, acordou } of sonos.filter((sono) => sono.acordou).sort((a, b) => a.deitou - b.deitou)) {
    soma += Math.max(0, noMinuto(acordou) - Math.max(noMinuto(deitou), ate));
    ate = Math.max(ate, noMinuto(acordou));
  }
  return soma / MINUTO;
}

const comHoras = (caderno) => todos(caderno).filter(({ acordou }) => acordou);

function totalDe(caderno, dia, sonos) {
  const minutos = minutosDe(sonos), [maior] = sonos.sort((a, b) => minutosDe([b]) - minutosDe([a]));
  return { minutos, anotou: sonos.length > 0, parte: Math.min(minutos / (maior?.meta ?? metaDoSono(caderno, dia)), 1) };
}

/** Quanto a pessoa dormiu e quanto da meta já foi, de 0 a 1. Vale a meta que o sono mais longo do dia guardou. */
export const sonoDoDia = (caderno, dia) => totalDe(caderno, dia, comHoras(caderno).filter((sono) => diaDoSono(sono) === dia));

/** A mesma conta para todos os dias com sono, de uma vez: Map de '2026-10-24' para o total. */
export function sonoPorDia(caderno) {
  const dias = new Map();
  for (const sono of comHoras(caderno)) {
    const dia = diaDoSono(sono);
    if (dias.has(dia)) dias.get(dia).push(sono);
    else dias.set(dia, [sono]);
  }
  return new Map([...dias].map(([dia, sonos]) => [dia, totalDe(caderno, dia, sonos)]));
}

/** Os sonos do dia que não foram cochilo, o último primeiro. */
export const noitesDoDia = (caderno, dia) => todos(caderno)
  .filter((sono) => (sono.acordou || sono.semHora) && diaDoSono(sono) === dia && !foiCochilo(planoDoSono(caderno, sono.deitou), sono)).sort(oUltimoAntes);

/** Os últimos dias que têm sono: [{ dia, minutos, sonos }]. minutos é null se nenhum sono do dia tem a hora de acordar. */
export function listaDoSono(caderno, agora) {
  const fechados = todos(caderno).filter((sono) => sono.acordou || sono.semHora);
  return ultimosDias(agora).map((dia) => {
    const sonos = fechados.filter((sono) => diaDoSono(sono) === dia).sort(oUltimoAntes);
    return { dia, minutos: sonos.some(({ acordou }) => acordou) ? minutosDe(sonos) : null, sonos };
  }).filter(({ sonos }) => sonos.length);
}
