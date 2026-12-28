// A água do dia: quantos copos, a meta e o que o Kilo diz. Um copo tem 250 ml.
// Os copos ficam guardados em partes, e cada parte só cresce: assim o que veio de dois aparelhos ou de duas abas se junta sem perder nem contar em dobro.
// { 'k3x': 5, 'k3x-a9b': 1 } são cinco copos postos por uma abertura do app, a k3x, e um deles tirado por outra, a a9b.
// caderno.cuidados tem os dias: { '2026-10-24': { agua: { 'k3x': 5 } } }.
import { chaveDoDia, dataDaChave } from './datas.js';
import { jaDeu } from './hora-do-dia.js';
import { limita } from './numeros.js';
import { ultimosDias } from './sono.js';

export const MAIS_COPOS = 24, GARRAFA = 2;
const META_DE_COMECO = 8, MENOR_META = 4, MAIOR_META = 16, MEIO_DIA = 12;
/** Quanto da meta já devia ter ido a partir de cada hora, da mais tarde para a mais cedo. */
const ESPERADO = [[19, 3 / 4], [15, 1 / 2], [MEIO_DIA, 1 / 4]];

/** Os copos que sobram em cada parte. O que cada aparelho tirou dela se soma: um de cada são dois a menos. Se tiraram mais do que ela tinha, ela fica em zero e as outras não mudam. */
function sobrasDe(agua) {
  const tirados = new Map();
  for (const [nome, quantos] of Object.entries(agua)) {
    const [parte, quemTirou] = nome.split('-');
    if (quemTirou) tirados.set(parte, (tirados.get(parte) || 0) + quantos);
  }
  return Object.entries(agua).filter(([nome]) => !nome.includes('-')).map(([parte, quantos]) => [parte, Math.max(0, quantos - (tirados.get(parte) || 0))]);
}

const conta = (agua) => sobrasDe(agua).reduce((soma, [, copos]) => soma + copos, 0);

/** Vale o maior de cada parte. Juntar de novo o que já estava junto não muda nada. */
export function juntaCopos(uma = {}, outra = {}) {
  const juntas = { ...uma };
  for (const [nome, quantos] of Object.entries(outra)) juntas[nome] = Math.max(juntas[nome] || 0, quantos);
  return juntas;
}

/** Se alguém já tirou desta parte, o copo novo precisa entrar em outra: outro aparelho pode ter tirado dela também, e o que passar do que ela tinha levaria o copo novo. */
export const jaTiraramDa = (agua, parte) => Object.keys(agua).some((nome) => nome.startsWith(`${parte}-`));

/** Põe os copos na parte, até 24 no dia. */
export function poeCopos(agua, parte, quantos) {
  const cabem = limita(MAIS_COPOS - conta(agua), 0, quantos);
  return cabem ? { ...agua, [parte]: (agua[parte] || 0) + cabem } : agua;
}

/** Tira um copo: da própria parte ou, sem nenhum nela, da que tem mais. */
export function tiraCopo(agua, parte) {
  const comCopo = sobrasDe(agua).filter(([, copos]) => copos).sort((a, b) => b[1] - a[1]);
  if (!comCopo.length) return agua;
  const [dona] = comCopo.find(([nome]) => nome === parte) || comCopo[0], nome = `${dona}-${parte}`;
  return { ...agua, [nome]: (agua[nome] || 0) + 1 };
}

/** settings.metasDaAgua tem o dia em que cada meta começou a valer, como as metas do fogo: { '2026-10-24': { copos: 10, quando } }. */
export function metaDaAgua({ settings }, dia) {
  const metas = settings.metasDaAgua || {}, vale = Object.keys(metas).filter((desde) => desde <= dia).sort().at(-1);
  return vale ? metas[vale].copos : META_DE_COMECO;
}

/** As metas com a nova, que vale deste dia em diante. */
export const metasComNova = ({ settings }, dia, copos, agora) =>
  ({ ...settings.metasDaAgua, [dia]: { copos: limita(copos, MENOR_META, MAIOR_META), quando: agora } });

/** Os copos, a meta e quanto dela já foi, de 0 a 1. */
export function aguaDoDia(caderno, dia) {
  const copos = conta(caderno.cuidados?.[dia]?.agua || {}), meta = metaDaAgua(caderno, dia);
  return { copos, meta, parte: Math.min(copos / meta, 1) };
}

/** Começa ligada para todos. */
export const aguaLigada = ({ settings }) => settings.aguaLigada?.valor !== false;

export function ontemDe(agora) {
  const dia = dataDaChave(chaveDoDia(agora));
  dia.setDate(dia.getDate() - 1);
  return chaveDoDia(dia);
}

/** Quantos copos matam a sede do Kilo agora, ou 0. A água esperada cresce com o dia. Quem desligou a água ou passou 7 dias sem anotar não é cobrado. */
export function coposQueFaltam(caderno, agora) {
  const esperado = ESPERADO.find(([hora]) => jaDeu(caderno, hora, agora));
  if (!esperado || !aguaLigada(caderno) || !ultimosDias(agora).some((dia) => aguaDoDia(caderno, dia).copos)) return 0;
  const { copos, meta } = aguaDoDia(caderno, chaveDoDia(agora));
  return Math.max(0, Math.ceil(meta * esperado[1]) - copos);
}
/** A mesma regra vale na tela Hoje e na da água. */
export const temSede = (caderno, agora) => coposQueFaltam(caderno, agora) > 0;

/** De manhã, sem nenhum copo, ele acorda seco. Mais tarde, só fala de sede se tem sede. */
export function falaDaAgua(caderno, agora) {
  const { copos, meta } = aguaDoDia(caderno, chaveDoDia(agora));
  if (temSede(caderno, agora) || (!copos && !jaDeu(caderno, MEIO_DIA, agora))) return 'Tô seco! Me ajuda?';
  if (!copos) return 'Bora beber um copo?';
  if (copos > meta) return 'Passou da meta. Tá ótimo!';
  if (copos === meta) return 'Meta batida! Tchibum!';
  if (copos === meta - 1) return 'Só mais um!';
  return copos < meta / 2 ? 'Boa! Já tô boiando.' : 'Tá subindo! Falta pouco.';
}
