// Os cadernos das demonstrações do fogo e da meta com prazo. Todos terminam agora, em qualquer dia da semana em que a pessoa abrir.
import { domingoDe, somaSemanas } from '../nucleo/calendario.js';
import { dataDaChave } from '../nucleo/datas.js';
import { montaMeta } from '../nucleo/meta-com-prazo.js';
import { montaExemplo } from './exemplo.js';

/** Segunda, quarta e sexta. */
const DIAS = [1, 3, 5], MEIO_DIA = 12 * 3600e3;

/** Às 19:10 do dia, a tantos dias do domingo. */
function noDia(domingo, dias) {
  const quando = dataDaChave(domingo);
  quando.setDate(quando.getDate() + dias);
  return quando.setHours(19, 10, 0, 0);
}

/** Os treinos das semanas passadas. quantos vai da mais velha para a última: [3, 1] são três treinos e depois um. */
const passadas = (atual, quantos) => quantos.flatMap((treinos, i) => DIAS.slice(0, treinos).map((dia) => noDia(somaSemanas(atual, i - quantos.length), dia)));

/** Dois treinos nesta semana, já feitos antes de agora: no domingo e na segunda ou, se ainda não deu tempo, espalhados até agora. */
function doisNestaSemana(atual, agora) {
  const jaFoi = [0, 1].map((dia) => noDia(atual, dia)).filter((quando) => quando < agora - MEIO_DIA);
  if (jaFoi.length === 2) return jaFoi;
  const comeco = dataDaChave(atual).setHours(0, 0, 0, 0);
  return [1, 2].map((parte) => comeco + ((agora - comeco) * parte) / 4);
}

const seguidas = (quantas) => Array.from({ length: quantas }, () => 3);

/** Ficar forte em 3 meses, começada há tantas semanas. */
const metaDe3Meses = (atual, atras) => ({ metaComPrazo: montaMeta({ id: 'meta-de-exemplo', tipo: 'forte', semanas: 12, criadaEm: somaSemanas(atual, -atras) }) });

const HISTORIAS = {
  /** Sete semanas, e falta um treino para a oitava. O aviso do deload já foi adiado. */
  'fogo-cresce': (atual, agora) => ({ dias: [...passadas(atual, seguidas(7)), ...doisNestaSemana(atual, agora)], ajustes: { deloadAdiado: atual } }),
  /** Seis semanas seguidas: é hora do deload. */
  deload: (atual) => ({ dias: passadas(atual, seguidas(6)), ajustes: {} }),
  /** Oito semanas, e na passada só um treino. */
  'fogo-apagou': (atual) => ({ dias: passadas(atual, [...seguidas(8), 1]), ajustes: {} }),
  /** Duas semanas de treino, sem meta. */
  'meta-nova': (atual) => ({ dias: passadas(atual, seguidas(2)), ajustes: {} }),
  /** Quatro anilhas, e falta um treino para a quinta. */
  'meta-anilha': (atual, agora) => ({ dias: [...passadas(atual, seguidas(7)), ...doisNestaSemana(atual, agora)], ajustes: { deloadAdiado: atual, ...metaDe3Meses(atual, 4) } }),
  /** Onze anilhas, e falta um treino para encher a barra. */
  'meta-cheia': (atual, agora) => ({ dias: [...passadas(atual, seguidas(11)), ...doisNestaSemana(atual, agora)], ajustes: { deloadAdiado: atual, ...metaDe3Meses(atual, 11) } }),
  /** As doze semanas acabaram, com nove anilhas. */
  'meta-prazo': (atual) => ({ dias: passadas(atual, [3, 3, 1, 3, 3, 1, 3, 3, 1, 3, 3, 3]), ajustes: metaDe3Meses(atual, 12) }),
};

export const ehHistoria = (qual) => Object.hasOwn(HISTORIAS, qual);

export function cadernoDaHistoria(qual, agora) {
  const { dias, ajustes } = HISTORIAS[qual](domingoDe(agora), agora), caderno = montaExemplo(dias.map((quando) => ({ quando, jiu: false })));
  return { ...caderno, settings: { ...caderno.settings, ...ajustes } };
}
