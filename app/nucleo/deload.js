// O deload: a semana mais leve, depois de seis seguidas batendo a meta.
// settings.deloads diz o que a pessoa decidiu em cada semana: { '2026-10-18': 'aceitou' } ou 'desistiu'. Adiar fica em deloadAdiado.
import { domingoDe, semanasEntre } from './calendario.js';
import { fogoDe } from './fogo.js';

const SEMANAS_ATE_O_DELOAD = 6;

/** Os treinos desta semana são leves. */
export const emDeload = ({ settings: { deloads } }, agora) => Boolean(deloads) && deloads[domingoDe(agora)] === 'aceitou';

/** O app avisa que é hora do deload. As seis semanas contam depois do último que a pessoa fez, e a semana atual não entra. */
export function horaDoDeload(caderno, agora) {
  const { deloads = {}, deloadAdiado } = caderno.settings, atual = domingoDe(agora);
  if (deloads[atual] || deloadAdiado === atual) return false;
  const ultimo = Object.keys(deloads).filter((semana) => semana < atual && deloads[semana] === 'aceitou').sort().at(-1);
  const depoisDele = ultimo ? semanasEntre(ultimo, atual) - 1 : Infinity;
  return Math.min(fogoDe(caderno, agora).passadas, depoisDele) >= SEMANAS_ATE_O_DELOAD;
}
