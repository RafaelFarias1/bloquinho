// As noites das demonstrações do sono. A hora de acordar se acerta com a hora de agora: assim cada uma abre no mesmo ponto a qualquer hora.
import { dataDaChave } from '../nucleo/datas.js';
import { MINUTO, noMinuto } from '../nucleo/hora-de-dormir.js';
import { montaSono, responde } from '../nucleo/sono.js';

const QUARTO_DE_HORA = 15, HORA = 60 * MINUTO, SETE_E_VINTE = 440 * MINUTO, CINCO_HORAS = 5 * HORA, SEM_AJUSTES = { settings: {} };

/** A hora do relógio, de 15 em 15 minutos, logo depois deste momento. */
function quartoDepoisDe(quando) {
  const data = new Date(quando), minutos = data.getHours() * 60 + data.getMinutes();
  data.setHours(0, (Math.floor(minutos / QUARTO_DE_HORA) + 1) * QUARTO_DE_HORA, 0, 0);
  return data.getTime();
}
const horaDe = (quando) => new Date(quando).getHours() * 60 + new Date(quando).getMinutes();
const noite = (deitou, resto) => montaSono(SEM_AJUSTES, { deitou: noMinuto(deitou), ...resto }, noMinuto(deitou));

/** Ontem e anteontem, das 23:20 às 6:40. */
function passadas(agora) {
  const as = (atras, horas, minutos) => {
    const data = new Date(agora);
    data.setDate(data.getDate() - atras);
    return data.setHours(horas, minutos, 0, 0);
  };
  const deOntem = noite(as(2, 23, 20), { acordou: as(1, 6, 40) }), deAnteontem = noite(as(3, 23, 20), { acordou: as(2, 6, 40) });
  return { ontem: responde(deOntem, 'normal', agora), anteontem: responde(deAnteontem, 'novo', agora) };
}

/** A noite de hoje, que acabou às 6:40 ou, antes disso, à meia-noite. */
function dormiu(agora, quanto) {
  const deManha = new Date(agora).setHours(6, 40, 0, 0), acordou = deManha < agora ? deManha : new Date(agora).setHours(0, 0, 0, 0);
  return { ...passadas(agora), hoje: noite(acordou - quanto, { acordou }) };
}

/** Falta um pouco mais que a meta para acordar, e a pessoa já dormiu hoje. */
export const noiteDeitar = (agora) => ({ hora: horaDe(quartoDepoisDe(agora + 7.25 * HORA)), sonos: dormiu(agora, SETE_E_VINTE) });

/** Longe da hora de deitar, com a noite de hoje boa ou curta. */
export const noiteBoa = (agora) => ({ hora: horaDe(quartoDepoisDe(agora + 12 * HORA)), sonos: dormiu(agora, SETE_E_VINTE) });
export const noiteCurta = (agora) => ({ ...noiteBoa(agora), sonos: dormiu(agora, CINCO_HORAS) });

/** A noite de hoje e a que acabou em cada um destes dias, todas boas. */
export function noitesBoas(agora, dias) {
  const { hora, sonos } = noiteBoa(agora), acordar = (dia) => dataDaChave(dia).setHours(6, 40, 0, 0);
  return { hora, sonos: { hoje: sonos.hoje, ...Object.fromEntries(dias.map((dia) => [dia, noite(acordar(dia) - SETE_E_VINTE, { acordou: acordar(dia) })])) } };
}

/** Deitou há 7 horas e 20, e falta pelo menos meia hora para acordar. */
export function noiteDormindo(agora) {
  const ate = quartoDepoisDe(agora + HORA / 2);
  return { hora: horaDe(ate), sonos: { ...passadas(agora), aberta: noite(agora - SETE_E_VINTE, { ate }) } };
}

/** Passou da hora de acordar há menos de uma hora. */
export function noiteFaltou(agora) {
  const ate = quartoDepoisDe(agora - HORA);
  return { hora: horaDe(ate), sonos: { ...passadas(agora), aberta: noite(ate - 7 * HORA, { ate }) } };
}
