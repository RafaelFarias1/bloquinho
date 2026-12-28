// Quatro semanas de água, comida e sono para a demonstração, até ontem. A semana passada tem água todos os dias: é a do recorde.
import { coposQueFaltam } from '../nucleo/agua.js';
import { domingoDe, somaSemanas } from '../nucleo/calendario.js';
import { REFEICOES } from '../nucleo/comida.js';
import { chaveDoDia, dataDaChave } from '../nucleo/datas.js';
import { refeicaoDaFome } from '../nucleo/fome.js';
import { MINUTO } from '../nucleo/hora-de-dormir.js';
import { montaSono, somaDias } from '../nucleo/sono.js';

const SEM_AJUSTES = { settings: {} };
/** De domingo a sábado, da semana mais velha à de agora. A água são os copos. */
const AGUA = ['8584863', '8838586', '5886848', '8888888', '8885888'];
/** As refeições de cada dia, como em REFEICOES: c é Caprichei, n Normal, b Besteira, x Não comi e - sem anotar. */
const COMIDA = [
  ['nnbn', 'cnbb', 'nnnn', 'ccnb', 'n--b', 'cnnc', 'bnbn'], ['ncnn', 'nnxb', 'cnnn', 'nncn', 'nnn-', 'nbbn', '----'], ['cnnn', 'nccn', 'nbxn', 'nnnc', 'ccnn', 'nnbb', 'nnn-'],
  ['ncnb', 'cnnn', 'ccnc', 'bnbn', 'nnnc', 'cnn-', 'nnnn'], ['nnnc', 'cncn', 'nnbb', 'ccnn', 'ncnn', 'cnnb', 'nnnn'],
];
/** As horas de sono de quem acordou naquele dia, e - sem anotar. */
const SONO = ['7585776', '8676757', '75878-6', '7785777', '8757787'];
const RESPOSTAS = { c: 'caprichei', n: 'normal', b: 'besteira', x: 'nada' };

const refeicao = (letra) => ({ quando: 1, como: RESPOSTAS[letra], prato: letra === 'c' ? ['proteina', 'salada'] : [] });
const refeicoes = (letras) => Object.fromEntries(REFEICOES.map(({ id }, i) => [id, letras[i]]).filter(([, letra]) => letra !== '-').map(([id, letra]) => [id, refeicao(letra)]));

/** Acordou às 6:40, tantas horas depois de deitar. */
function noite(dia, horas) {
  const acordou = dataDaChave(dia).setHours(6, 40, 0, 0), deitou = acordou - horas * 60 * MINUTO;
  return montaSono(SEM_AJUSTES, { deitou, acordou }, acordou);
}

/** Os dias até ontem, com o lugar de cada um: [{ dia, semana, i }]. */
function diasAteOntem(agora) {
  const hoje = chaveDoDia(agora), atual = domingoDe(agora);
  return AGUA.flatMap((_, semana) => Array.from({ length: 7 }, (__, i) => ({ dia: somaDias(somaSemanas(atual, semana + 1 - AGUA.length), i), semana, i }))).filter(({ dia }) => dia < hoje);
}

/** O que já devia ter sido bebido e comido hoje: a demonstração abre com o Kilo bem a qualquer hora. */
function comHoje(agora, cuidados, comidas) {
  const hoje = chaveDoDia(agora), copos = coposQueFaltam({ ...SEM_AJUSTES, cuidados }, agora), doDia = {};
  for (const { id } of REFEICOES) if (refeicaoDaFome({ ...SEM_AJUSTES, comidas: { ...comidas, [hoje]: doDia } }, agora)) doDia[id] = refeicao('n');
  return { cuidados: copos ? { ...cuidados, [hoje]: { agua: { exemplo: copos } } } : cuidados, comidas: Object.keys(doDia).length ? { ...comidas, [hoje]: doDia } : comidas };
}

/** O que fica guardado no aparelho: { agua, comida, sono }, cada um como em cuidados.js, comida.js e sono.js. */
export function cuidadosDeExemplo(agora) {
  const dias = diasAteOntem(agora);
  const { cuidados, comidas } = comHoje(agora, Object.fromEntries(dias.map(({ dia, semana, i }) => [dia, { agua: { exemplo: +AGUA[semana][i] } }])), Object.fromEntries(dias.map(({ dia, semana, i }) => [dia, refeicoes(COMIDA[semana][i])])));
  const sonos = Object.fromEntries(dias.filter(({ semana, i }) => SONO[semana][i] !== '-').map(({ dia, semana, i }) => [`noite-${dia}`, noite(dia, +SONO[semana][i])]));
  return { agua: { dias: cuidados, naConta: {} }, comida: { comidas, naConta: {} }, sono: { sonos, naConta: {} } };
}
