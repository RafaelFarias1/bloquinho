// O que a pessoa está marcando numa refeição, antes de anotar. É um destes:
// { como, prato }, sem dieta, que começa sem nada marcado; ou { lista, outra, noLugar }, com a lista da dieta já marcada.
import { anotada } from './comida.js';
import { listasDaDieta, segueDieta } from './dieta.js';

const EM_BRANCO = { como: null, prato: [] };

/** A refeição já anotada abre com a resposta dela e a lista daquele momento. A que falta abre pela dieta de agora ou, vazia nela, pelo jeito sem dieta. */
export function fichaDaRefeicao(caderno, dia, id) {
  const refeicao = anotada(caderno, dia, id);
  if (refeicao) {
    const { quando, ...resposta } = refeicao;
    return resposta;
  }
  const alimentos = segueDieta(caderno) ? listasDaDieta(caderno)[id] : [];
  return alimentos.length ? { lista: alimentos.map((alimento) => ({ ...alimento, comi: true })), outra: '', noLugar: false } : EM_BRANCO;
}

export const marcaNoPrato = (ficha, oQue) => ({ ...ficha, prato: ficha.prato.includes(oQue) ? ficha.prato.filter((outro) => outro !== oQue) : [...ficha.prato, oQue] });

/** Marcar um alimento da lista quer dizer que a outra coisa não foi no lugar dela. */
export const marcaDaLista = (ficha, i) => ({ ...ficha, noLugar: false, lista: ficha.lista.map((alimento, qual) => (qual === i ? { ...alimento, comi: !alimento.comi } : alimento)) });

export const tiraOutra = (ficha) => ({ ...ficha, outra: '', noLugar: false });

/** O que falta para anotar, em palavras, ou null. */
export const faltaNaFicha = ({ lista, como }) => (lista || como ? null : 'Escolhe como foi.');

/** O que fica anotado. Quem não comeu não tem prato, e no lugar da lista nenhum alimento dela conta como comido. */
export function respostaDaFicha({ como, prato, lista, outra, noLugar }) {
  if (!lista) return { como, prato: como === 'nada' ? [] : prato };
  return { lista: noLugar ? lista.map((alimento) => ({ ...alimento, comi: false })) : lista, outra, noLugar };
}
