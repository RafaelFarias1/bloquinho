// A meta com prazo: cada semana batida no fogo põe uma anilha na barra. As anilhas saem dos treinos anotados e não ficam guardadas.
// settings.metaComPrazo tem a escolha da pessoa, ou null se ela encerrou. Não confunda com settings.metas, os treinos por semana.
import { domingoDe, semanasEntre, somaSemanas } from './calendario.js';
import { dataDaChave } from './datas.js';
import { metaEscolhida, semORegistro, semanasDoFogo, temTreinoDaSemanaPassada, treinosQueValem } from './fogo.js';
import { separaPorTreino } from './historico.js';
import { pesoMaisAlto } from './progresso.js';
import { ehLeve } from './tecnicas.js';

export const TIPOS = [['forte', 'Ficar forte'], ['corpo', 'Ganhar corpo'], ['secar', 'Secar'], ['energia', 'Ter energia']];
/** As semanas de cada prazo e o nome dele. */
export const PRAZOS = [[4, '1 mês'], [8, '2 meses'], [12, '3 meses'], [26, '6 meses']];
const NOME_DO_TIPO = Object.fromEntries(TIPOS), NOME_DO_PRAZO = Object.fromEntries(PRAZOS);
export const nomeDoTipo = (tipo) => NOME_DO_TIPO[tipo] || 'Sua meta';
export const nomeDoPrazo = (semanas) => NOME_DO_PRAZO[semanas] || `${semanas} semanas`;

/**
 * O que fica guardado. criadaEm e desde são domingos: o da semana da escolha e o da primeira semana que conta.
 * semData é de quem continuou até encher. batida tem os números do dia em que a barra encheu, e vista diz se a tela já apareceu.
 * Todo campo existe desde o começo, para dois aparelhos se juntarem campo por campo.
 */
export const montaMeta = ({ id, tipo, semanas, criadaEm, desde = criadaEm }) => ({ id, tipo, semanas, criadaEm, desde, semData: false, batida: null });

/** A semana que encheu uma barra não conta na seguinte: a nova começa no outro domingo. */
export function comecoDaNova({ settings }, agora) {
  const atual = domingoDe(agora), { semanaDaMetaBatida } = settings, livre = semanaDaMetaBatida ? somaSemanas(semanaDaMetaBatida, 1) : atual;
  return livre > atual ? livre : atual;
}

/** A semana da escolha não conta contra a pessoa: se acaba sem ser batida, o prazo começa inteiro no domingo seguinte. */
function comecoDaMeta({ criadaEm, desde }, semanas, atual) {
  const primeira = semanas.find(({ semana }) => semana === desde);
  return desde === criadaEm && desde < atual && !primeira?.bateu ? somaSemanas(desde, 1) : desde;
}

/**
 * A meta de agora, ou null: o que está guardado mais comeco, anilhas, treinos desde o começo, e total,
 * que é null quando não há mais total a mostrar. A meta batida fica com a barra cheia, mesmo que um treino seja apagado.
 */
export function metaDe(caderno, agora) {
  const meta = caderno.settings.metaComPrazo;
  if (!meta) return null;
  const todas = semanasDoFogo(caderno, agora), comeco = comecoDaMeta(meta, todas, domingoDe(agora)), dela = todas.filter(({ semana }) => semana >= comeco);
  const batidas = dela.filter(({ bateu }) => bateu), treinos = dela.reduce((soma, semana) => soma + semana.treinos, 0);
  const total = meta.semanas * metaEscolhida(caderno, agora);
  return {
    ...meta, comeco, treinos, total: meta.semData || treinos > total ? null : total,
    anilhas: meta.batida ? meta.semanas : Math.min(batidas.length, meta.semanas),
  };
}

/** O nome do mês em que o prazo acaba. O último dia é um sábado. */
export function mesDoFim(comeco, semanas) {
  const ultimo = dataDaChave(somaSemanas(comeco, semanas));
  ultimo.setDate(ultimo.getDate() - 1);
  return ultimo.toLocaleDateString('pt-BR', { month: 'long' });
}

export const ateQuando = ({ semData, comeco, semanas }) => (semData ? 'até encher a barra' : `até ${mesDoFim(comeco, semanas)}`);

/** Os prazos que ainda não acabaram e têm mais semanas do que as anilhas já ganhas. */
export const prazosQueCabem = ({ comeco, anilhas }, agora) =>
  PRAZOS.filter(([semanas]) => semanas > anilhas && somaSemanas(comeco, semanas) > domingoDe(agora));

/** O prazo acabou com a barra incompleta, e a pessoa ainda não viu a pergunta. */
export function prazoAcabou(caderno, agora) {
  const meta = metaDe(caderno, agora);
  if (!meta || meta.semData || meta.anilhas >= meta.semanas || temTreinoDaSemanaPassada(caderno, agora)) return false;
  return somaSemanas(meta.comeco, meta.semanas) <= domingoDe(agora);
}

export const faltaVerABatida = ({ settings }) => Boolean(settings.metaComPrazo?.batida) && !settings.metaComPrazo.batida.vista;

/** Se esta semana batida pôs uma anilha na barra. */
export function semanaPosAnilha(caderno, semana, agora) {
  const meta = metaDe(caderno, agora);
  return Boolean(meta) && semana >= meta.comeco && (!meta.batida || meta.batida.semana === semana);
}

/** O exercício de musculação em que o peso mais subiu, em porcentagem, do primeiro ao último treino: { nome, de, para }, ou null. */
function oQueMaisSubiu(caderno, de, ate) {
  const doPeriodo = new Set(treinosQueValem(caderno).filter(({ startedAt }) => domingoDe(startedAt) >= de && domingoDe(startedAt) <= ate).map(({ id }) => id));
  const contam = caderno.logs.filter((registro) => doPeriodo.has(registro.sid) && registro.tech !== 'time' && !ehLeve(registro));
  let melhor = null;
  for (const exercicio of new Set(contam.map(({ eid }) => eid))) {
    const registros = contam.filter(({ eid }) => eid === exercicio);
    const pesos = separaPorTreino(registros).map((feitos) => Math.max(...feitos.map((registro) => pesoMaisAlto(registro) || 0))).filter(Boolean);
    const [primeiro] = pesos, ultimo = pesos.at(-1);
    if (ultimo > primeiro && (!melhor || ultimo / primeiro > melhor.para / melhor.de)) melhor = { nome: registros.at(-1).name, de: primeiro, para: ultimo };
  }
  return melhor;
}

/** Os números da meta que acabou de encher a barra, até a semana que a encheu. null se ainda falta anilha ou se ela já estava batida. */
export function resumoDaBatida(caderno, agora) {
  const meta = metaDe(caderno, agora);
  if (!meta || meta.batida || meta.anilhas < meta.semanas) return null;
  const dela = semanasDoFogo(caderno, agora).filter(({ semana }) => semana >= meta.comeco), { semana: ultima } = dela.filter(({ bateu }) => bateu)[meta.semanas - 1];
  const periodo = dela.filter(({ semana }) => semana <= ultima);
  return {
    semana: ultima, vista: false, durou: semanasEntre(meta.comeco, ultima) + 1, treinos: periodo.reduce((soma, { treinos }) => soma + treinos, 0),
    maiorFogo: Math.max(...periodo.map(({ seguidas }) => seguidas)), exercicio: oQueMaisSubiu(caderno, meta.comeco, ultima),
  };
}

/** Apagar este registro tira uma anilha da barra. */
export function apagarTiraAnilha(caderno, id, agora) {
  const antes = metaDe(caderno, agora);
  return Boolean(antes) && metaDe(semORegistro(caderno, id), agora).anilhas < antes.anilhas;
}
