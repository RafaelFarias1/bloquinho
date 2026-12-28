// A hora de acordar, a meta de sono e o que a hora de agora pede: deitar, cochilar ou nada. As horas do relógio são minutos desde a meia-noite: 420 é 7:00.
import { chaveDoDia } from './datas.js';
import { limita } from './numeros.js';

export const MINUTO = 60e3;
const UMA_HORA = 60, UM_DIA = 24 * UMA_HORA, SETE_HORAS = 7 * UMA_HORA;
const PASSO_DA_HORA = 15, PASSO_DA_META = 30, MENOR_META = 4 * UMA_HORA, MAIOR_META = 12 * UMA_HORA;
/** Faltando mais que isto para acordar, quem deita está cochilando. */
const LONGE_DE_ACORDAR = 12 * UMA_HORA;
export const COCHILO = 30;
const PASSO_DO_COCHILO = 5, MAIOR_COCHILO = 3 * UMA_HORA;

/** O sono se conta em minutos inteiros, para a conta bater com as horas que a pessoa lê. */
export const noMinuto = (quando) => Math.floor(quando / MINUTO) * MINUTO;

/** Começa ligado para todos. */
export const sonoLigado = ({ settings }) => settings.sonoLigado?.valor !== false;

export const horaDeAcordar = ({ settings }) => settings.horaDeAcordar?.valor ?? SETE_HORAS;
/** Um passo antes (-1) ou depois (1). Passa da meia-noite para os dois lados. */
export const andaHora = (hora, sentido) => (hora + sentido * PASSO_DA_HORA + UM_DIA) % UM_DIA;
export const andaCochilo = (minutos, sentido) => limita(minutos + sentido * PASSO_DO_COCHILO, PASSO_DO_COCHILO, MAIOR_COCHILO);

/** settings.metasDoSono tem o dia em que cada meta começou a valer, como as metas da água: { '2026-10-24': { minutos: 450, quando } }. */
export function metaDoSono({ settings }, dia) {
  const metas = settings.metasDoSono || {}, vale = Object.keys(metas).filter((desde) => desde <= dia).sort().at(-1);
  return vale ? metas[vale].minutos : SETE_HORAS;
}

/** As metas com um passo a menos (-1) ou a mais (1), deste dia em diante. */
export const metasDoSonoAndando = (caderno, dia, sentido, agora) =>
  ({ ...caderno.settings.metasDoSono, [dia]: { minutos: limita(metaDoSono(caderno, dia) + sentido * PASSO_DA_META, MENOR_META, MAIOR_META), quando: agora } });

/** A próxima vez que o relógio do celular marca esta hora. */
export function proximaVez(hora, agora) {
  const quando = new Date(agora);
  quando.setHours(0, hora, 0, 0);
  if (quando.getTime() <= agora) quando.setDate(quando.getDate() + 1);
  return quando.getTime();
}

/** A hora de acordar e a meta que valem agora: { hora, meta }. */
export const planoDoSono = (caderno, agora) => ({ hora: horaDeAcordar(caderno), meta: metaDoSono(caderno, chaveDoDia(agora)) });

/** Quantos minutos de sono dá, deitando agora. */
export const sonoQueResta = (hora, agora) => (proximaVez(hora, agora) - noMinuto(agora)) / MINUTO;

const pertoDeDeitar = ({ hora, meta }, agora) => sonoQueResta(hora, agora) <= meta + UMA_HORA;

/** O que deitar agora quer dizer. */
export const ehCochilo = (plano, agora) => sonoQueResta(plano.hora, agora) > LONGE_DE_ACORDAR && !pertoDeDeitar(plano, agora);

/** Um sono anotado que começou longe da hora da noite e durou pouco. O que passa do maior cochilo é a noite de quem dorme de dia. */
export const foiCochilo = (plano, { deitou, acordou }) => ehCochilo(plano, deitou) && !(acordou - deitou > MAIOR_COCHILO * MINUTO);

/** De uma hora antes de deitar até a hora de acordar. Quem já dormiu e acordou depois da hora de deitar não vê mais naquela noite. */
export function ehHoraDeDeitar(caderno, agora) {
  const plano = planoDoSono(caderno, agora);
  if (!sonoLigado(caderno) || !pertoDeDeitar(plano, agora)) return false;
  const deitar = proximaVez(plano.hora, agora) - plano.meta * MINUTO;
  return !Object.values(caderno.sonos || {}).some(({ acordou }) => acordou > deitar && acordou <= agora);
}

/** "7:00", como no relógio. */
export const horaEscrita = (hora) => `${Math.floor(hora / UMA_HORA)}:${String(hora % UMA_HORA).padStart(2, '0')}`;
export function horaDoRelogio(quando) {
  const data = new Date(quando);
  return horaEscrita(data.getHours() * UMA_HORA + data.getMinutes());
}

/** Quanto tempo de sono: "7 h 20", "8 h" ou "30 min". */
export function duracao(minutos) {
  const horas = Math.floor(minutos / UMA_HORA), resto = minutos % UMA_HORA;
  if (!horas) return `${resto} min`;
  return resto ? `${horas} h ${String(resto).padStart(2, '0')}` : `${horas} h`;
}

/** A meta por inteiro: "7 horas" ou "7 horas e meia". */
export const metaEscrita = (minutos) => `${Math.floor(minutos / UMA_HORA)} horas${minutos % UMA_HORA ? ' e meia' : ''}`;
