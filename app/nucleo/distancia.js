// A distância de uma atividade. Fica guardada em metros, e a pessoa lê e escreve em quilômetros ou, na natação, em metros.
import { limita } from './numeros.js';

/** metros é quanto vale uma unidade, passo quanto um toque muda e precisao até onde vai o que a pessoa escreve. Tudo em metros. */
const UNIDADES = { km: { metros: 1000, passo: 500, precisao: 10 }, m: { metros: 1, passo: 50, precisao: 1 } };
const MAIOR = 999e3;
const EM_KM = ['corrida', 'bike', 'caminhada'], EM_METROS = ['natação'];

/** 'km', 'm' ou null, se a atividade não tem distância. */
export function unidadeDaDistancia(atividade) {
  const nome = (atividade || '').trim().toLowerCase();
  if (EM_KM.includes(nome)) return 'km';
  return EM_METROS.includes(nome) ? 'm' : null;
}

/** Um toque no menos (-1) ou no mais (1). Em zero ela fica vazia de novo. */
export const andaDistancia = (metros, unidade, sentido) => limita((metros ?? 0) + sentido * UNIDADES[unidade].passo, 0, MAIOR) || null;

/** O que a pessoa escreveu, em metros: "5,2" km são 5200, e "1.500" m são 1500. Vazio, zero ou letra vira null. */
export function leDistancia(texto, unidade) {
  const { metros, precisao } = UNIDADES[unidade], semMilhar = unidade === 'm' ? texto.replace(/\.(?=\d{3})/g, '') : texto;
  const escrito = parseFloat(semMilhar.replace(',', '.')), distancia = Math.round((escrito * metros) / precisao) * precisao;
  return distancia > 0 ? Math.min(distancia, MAIOR) : null;
}

export const distanciaNoCampo = (metros, unidade) => (metros == null ? '' : String(metros / UNIDADES[unidade].metros).replace('.', ','));

/** "5,2 km" ou "1.500 m". */
export const distanciaEscrita = (metros, unidade) => `${(metros / UNIDADES[unidade].metros).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} ${unidade}`;
