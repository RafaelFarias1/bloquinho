// O cansaço do Kilo: a noite de hoje foi curta, ou a pessoa acordou moída.
import { chaveDoDia } from './datas.js';
import { duracao, sonoLigado } from './hora-de-dormir.js';
import { noitesDoDia, sonoDoDia } from './sono.js';

const SEIS_HORAS = 6 * 60;

/** Por que ele está cansado, em poucas palavras, ou null: "Dormiu 5 h" ou "Acordou moído". Dormir de tarde soma, mas só com cochilo anotado ninguém sabe como foi a noite. */
export function cansacoDeHoje(caderno, agora) {
  const hoje = chaveDoDia(agora), noites = sonoLigado(caderno) ? noitesDoDia(caderno, hoje) : [], { minutos } = sonoDoDia(caderno, hoje);
  if (noites.some(({ acordou }) => acordou) && minutos < SEIS_HORAS) return `Dormiu ${duracao(minutos)}`;
  return noites.find(({ como }) => como)?.como === 'moido' ? 'Acordou moído' : null;
}
