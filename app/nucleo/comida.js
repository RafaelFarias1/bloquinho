// As 4 refeições do dia: como cada uma foi, o que falta anotar e como juntar o que veio de dois lugares.
// caderno.comidas tem os dias: { '2026-10-24': { almoco: refeicao } }. Uma refeição anotada é um destes:
// { quando, como, prato }, para quem anota sem dieta; ou { quando, lista, outra, noLugar }, com a lista da dieta naquele momento.
// Na lista, cada alimento é { nome, quanto, comi }. outra é o que a pessoa comeu fora dela, e noLugar diz que foi só isso.
// quando é a última vez que ela mudou. A que ficou sem anotar é só { quando, apagada: true }.
import { ontemDe } from './agua.js';
import { chaveDoDia } from './datas.js';

export const REFEICOES = [
  { id: 'cafe', nome: 'Café', artigo: 'o' }, { id: 'almoco', nome: 'Almoço', artigo: 'o' },
  { id: 'lanche', nome: 'Lanche', artigo: 'o' }, { id: 'janta', nome: 'Janta', artigo: 'a' },
];
export const COMO_FOI = [['caprichei', 'Caprichei'], ['normal', 'Normal'], ['besteira', 'Besteira'], ['nada', 'Não comi']];
export const NO_PRATO = [['proteina', 'Proteína'], ['salada', 'Salada'], ['fruta', 'Fruta'], ['arroz-e-feijao', 'Arroz e feijão'], ['doce', 'Doce']];

export const refeicaoDe = (id) => REFEICOES.find((refeicao) => refeicao.id === id);
/** "o almoço", "a janta". */
export const comArtigo = ({ artigo, nome }) => `${artigo} ${nome.toLowerCase()}`;

/** Começa ligada para todos. */
export const comidaLigada = ({ settings }) => settings.comidaLigada?.valor !== false;

/** Só dá para anotar e mudar hoje e ontem. */
export const daParaMudar = (dia, agora) => dia === chaveDoDia(agora) || dia === ontemDe(agora);

/** A refeição anotada, ou null. */
export function anotada({ comidas }, dia, id) {
  const refeicao = comidas?.[dia]?.[id];
  return refeicao && !refeicao.apagada ? refeicao : null;
}

/** As que ainda não foram anotadas, na ordem do dia. */
export const queFaltam = (caderno, dia) => REFEICOES.filter(({ id }) => !anotada(caderno, dia, id));

/** Quantas foram anotadas, com qualquer resposta, e quanto do dia já foi, de 0 a 1. */
export function comidaDoDia(caderno, dia) {
  const total = REFEICOES.length, anotadas = total - queFaltam(caderno, dia).length;
  return { anotadas, total, parte: anotadas / total };
}

/** A mudança é sempre mais nova que a de antes, mesmo que o relógio volte. */
const maisNovaQue = (antes, agora) => Math.max(agora, (antes?.quando ?? 0) + 1);
/** resposta é o que a ficha montou: veja respostaDaFicha. */
export const anotaPorCima = (antes, resposta, agora) => ({ ...resposta, quando: maisNovaQue(antes, agora) });
export const semResposta = (antes, agora) => ({ apagada: true, quando: maisNovaQue(antes, agora) });

const emTexto = ({ apagada, como, prato, outra, noLugar, lista }) => JSON.stringify([apagada, como, prato, outra, noLugar, lista?.map(({ nome, quanto, comi }) => [nome, quanto, comi])]);

/** A mesma refeição, mudada em dois lugares: vale a última. No mesmo instante, os dois lados escolhem a mesma. */
export function juntaRefeicao(uma, outra) {
  if (!uma || !outra) return uma || outra;
  if (uma.quando !== outra.quando) return uma.quando > outra.quando ? uma : outra;
  return emTexto(uma) >= emTexto(outra) ? uma : outra;
}

export function juntaComidas(umas = {}, outras = {}) {
  const juntas = { ...umas };
  for (const [dia, refeicoes] of Object.entries(outras)) {
    juntas[dia] = { ...umas[dia] };
    for (const [id, refeicao] of Object.entries(refeicoes || {})) juntas[dia][id] = juntaRefeicao(juntas[dia][id], refeicao);
  }
  return juntas;
}

const NOMES = Object.fromEntries(COMO_FOI);
/** "Comi tudo", "Comi 3 de 4" ou "Não comi". */
export function quantoComeu(lista) {
  const comidos = lista.filter(({ comi }) => comi).length;
  if (!comidos) return 'Não comi';
  return comidos === lista.length ? 'Comi tudo' : `Comi ${comidos} de ${lista.length}`;
}

/** A refeição anotada em poucas palavras: "Caprichei", "Comi tudo", "Pizza, 2 fatias" ou "Comi 3 de 4, mais Pizza, 2 fatias". */
export function resumoDaRefeicao({ como, lista, outra }) {
  if (!lista) return NOMES[como];
  if (!outra) return quantoComeu(lista);
  return lista.some(({ comi }) => comi) ? `${quantoComeu(lista)}, mais ${outra}` : outra;
}

const teveProteina = ({ como, prato = [] }) => como !== 'besteira' && prato.includes('proteina') && !prato.includes('doce');
const TUDO_ANOTADO = 'As 4 estão aqui.';

/** O que o Kilo diz na lista do dia. id é a refeição que a pessoa acabou de anotar, se foi isso. Nunca tem bronca, conselho nem nota. */
export function falaDaComida(caderno, dia, id, ehOntem) {
  const refeicao = id && anotada(caderno, dia, id);
  if (refeicao && teveProteina(refeicao)) return 'Teve proteína! Barriga feliz.';
  if (refeicao?.como === 'besteira' || refeicao?.outra) return 'Acontece! Tá anotado.';
  const [proxima] = queFaltam(caderno, dia), falta = ehOntem ? 'Esqueceu alguma refeição?' : proxima && `Falta ${comArtigo(proxima)}.`;
  if (!refeicao) return proxima ? falta : TUDO_ANOTADO;
  return ehOntem ? 'Anotado!' : `Anotado! ${proxima ? falta : TUDO_ANOTADO}`;
}
