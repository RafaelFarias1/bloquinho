// Os hábitos que a pessoa cria: em quais dias valem, o que ela já marcou e quanto fez na semana, de domingo a sábado.
// settings.habitos tem um por id: { criado, nome, cara, dias, pausas }. nome e cara são { valor, quando }.
// dias diz quais dias da semana valiam desde cada data, e pausas se ele ficou pausado desde ela: { '2026-10-24': { valor: [1, 3, 5], quando } }. 0 é domingo.
// O hábito apagado fica só com { apagado: true }, e não volta: é por ele que os outros aparelhos sabem o que tirar.
// caderno.marcas tem os dias: { '2026-10-24': { id: { feito, quando } } }.
import { semanaDe } from './calendario.js';
import { chaveDoDia, dataDaChave } from './datas.js';
import { lista, maiuscula } from './palavras.js';
import { juntaPorDia, maisNovaQue } from './por-dia.js';

/** As quatro figuras do desenho. */
export const CARAS = [['ler', 'Ler'], ['calma', 'Calma'], ['corpo', 'Corpo'], ['lazer', 'Lazer']];
export const DIAS_POR_EXTENSO = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const TRES_LETRAS = 3;

/** A ficha de um hábito novo: de segunda a sexta, como no desenho. */
export const habitoEmBranco = () => ({ nome: '', cara: CARAS[0][0], dias: [1, 2, 3, 4, 5] });

/** Começam ligados para todos. */
export const habitosLigados = ({ settings }) => settings.habitosLigados?.valor !== false;

/** O que valia num dia, ou undefined se ainda não tinha nada. */
const valiaEm = (datas = {}, dia) => datas[Object.keys(datas).filter((desde) => desde <= dia).sort().at(-1)]?.valor;

const valeNoDia = ({ dias }, dia) => (valiaEm(dias, dia) || []).includes(dataDaChave(dia).getDay());
const pausadoEm = ({ pausas }, dia) => valiaEm(pausas, dia) === true;

/** Todos os que não foram apagados, até os pausados, do mais velho para o mais novo, como estão neste dia: [{ id, nome, cara, dias, pausado }]. */
export const habitosDe = ({ settings }, dia) => Object.entries(settings.habitos || {}).filter(([, { apagado }]) => !apagado)
  .sort(([id, um], [outroId, outro]) => um.criado - outro.criado || (id < outroId ? -1 : 1))
  .map(([id, habito]) => ({ id, nome: habito.nome.valor, cara: habito.cara.valor, dias: valiaEm(habito.dias, dia) || [], pausado: pausadoEm(habito, dia) }));
export const habitoDe = (caderno, id, dia) => habitosDe(caderno, dia).find((habito) => habito.id === id);

/** Os que aparecem na tela Hoje. */
export function habitosDeHoje(caderno, agora) {
  const hoje = chaveDoDia(agora);
  return habitosLigados(caderno) ? habitosDe(caderno, hoje).filter(({ dias, pausado }) => !pausado && dias.includes(new Date(agora).getDay())) : [];
}

export const foiFeito = ({ marcas }, id, dia) => marcas?.[dia]?.[id]?.feito === true;
/** Este era um dos dias escolhidos, na época dele. Antes de o hábito existir, nenhum era. */
export const eraDiaDoHabito = ({ settings }, id, dia) => valeNoDia(settings.habitos[id], dia);

/** Conta sobre os dias que valeram na semana, na época de cada um. O dia marcado conta sempre, mesmo que depois a pessoa pause ou mude os dias. */
export function semanaDoHabito(caderno, id, agora) {
  const habito = caderno.settings.habitos[id], semana = semanaDe(agora).map(chaveDoDia), feitos = semana.filter((dia) => foiFeito(caderno, id, dia));
  const valeram = semana.filter((dia) => feitos.includes(dia) || (valeNoDia(habito, dia) && !pausadoEm(habito, dia)));
  return { feitos: feitos.length, total: valeram.length };
}

/** Os hábitos feitos neste dia, também os de agora pausados. */
export const habitosFeitos = (caderno, dia) => (habitosLigados(caderno) ? habitosDe(caderno, dia).filter(({ id }) => foiFeito(caderno, id, dia)) : []);

/**
 * Uma linha por hábito, com os sete dias da semana: [{ id, nome, dias }]. Cada dia é 'feito', mesmo fora do combinado, 'faltou', se era dia dele e não foi marcado, ou null.
 * O hábito aparece se em algum dia da semana ele já existia e não estava pausado, ou se tem marca nela.
 */
export function habitosDaSemana(caderno, semana) {
  if (!habitosLigados(caderno)) return [];
  return habitosDe(caderno, semana.at(-1)).map(({ id, nome }) => {
    const habito = caderno.settings.habitos[id], valia = (dia) => Boolean(valiaEm(habito.dias, dia)) && !pausadoEm(habito, dia);
    const comoFoi = (dia) => (foiFeito(caderno, id, dia) ? 'feito' : valia(dia) && valeNoDia(habito, dia) ? 'faltou' : null);
    return { id, nome, dias: semana.map(comoFoi), valeu: semana.some(valia) };
  }).filter(({ dias, valeu }) => valeu || dias.includes('feito')).map(({ id, nome, dias }) => ({ id, nome, dias }));
}

/** "Todo dia", "Só sábado" ou "Seg, qua e sex". */
export function diasEscritos(dias) {
  if (dias.length === DIAS_POR_EXTENSO.length) return 'Todo dia';
  if (dias.length === 1) return `Só ${DIAS_POR_EXTENSO[dias[0]].toLowerCase()}`;
  return maiuscula(lista(dias.map((dia) => DIAS_POR_EXTENSO[dia].slice(0, TRES_LETRAS).toLowerCase())));
}

/** Tira ou põe um dia, e eles ficam em ordem. */
export const comOuSemODia = (dias, dia) => (dias.includes(dia) ? dias.filter((outro) => outro !== dia) : [...dias, dia].sort());

/** O que falta para guardar, em palavras, ou null. */
export function faltaNoHabito({ nome, dias }) {
  if (!nome.trim()) return 'Escreve qual é o hábito.';
  return dias.length ? null : 'Escolhe pelo menos um dia.';
}

const mudaValor = (antes, valor, agora) => ({ valor, quando: maisNovaQue(antes, agora) });
const desdeHoje = (datas, valor, agora) => ({ ...datas, [chaveDoDia(agora)]: mudaValor(datas?.[chaveDoDia(agora)], valor, agora) });

export const montaHabito = ({ nome, cara, dias }, agora) =>
  ({ criado: agora, nome: mudaValor(null, nome.trim(), agora), cara: mudaValor(null, cara, agora), dias: desdeHoje({}, dias, agora) });

/** antes é a ficha como a pessoa abriu: só o que ela mudou leva a hora de agora, para não desfazer o que outro aparelho mudou no resto. Os dias valem de hoje em diante. */
export function mudaNoHabito(habito, { nome, cara, dias }, antes, agora) {
  const novo = { ...habito };
  if (nome.trim() !== antes.nome) novo.nome = mudaValor(habito.nome, nome.trim(), agora);
  if (cara !== antes.cara) novo.cara = mudaValor(habito.cara, cara, agora);
  if (dias.join() !== antes.dias.join()) novo.dias = desdeHoje(habito.dias, dias, agora);
  return novo;
}
export const pausaNoHabito = (habito, pausado, agora) => ({ ...habito, pausas: desdeHoje(habito.pausas, pausado, agora) });

export const marca = (antes, feito, agora) => ({ feito, quando: maisNovaQue(antes, agora) });
/** A mesma marca, mudada em dois lugares: vale a última. No mesmo instante, fica o que a pessoa fez. */
function juntaMarca(uma, outra) {
  if (!uma || !outra) return uma || outra;
  if (uma.quando !== outra.quando) return uma.quando > outra.quando ? uma : outra;
  return uma.feito ? uma : outra;
}
export const juntaMarcas = (umas, outras) => juntaPorDia(umas, outras, juntaMarca);

export const idsApagados = ({ settings }) => Object.entries(settings.habitos || {}).filter(([, { apagado }]) => apagado).map(([id]) => id);
/** As marcas sem as dos hábitos que a pessoa apagou. Se não tem nenhuma, são as mesmas. */
export function semAsDosApagados(caderno, marcas) {
  const apagados = new Set(idsApagados(caderno));
  if (!Object.values(marcas).some((doDia) => Object.keys(doDia).some((id) => apagados.has(id)))) return marcas;
  return Object.fromEntries(Object.entries(marcas).map(([dia, doDia]) => [dia, Object.fromEntries(Object.entries(doDia).filter(([id]) => !apagados.has(id)))]));
}
