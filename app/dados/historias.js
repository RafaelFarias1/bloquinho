// Os cadernos das demonstrações do fogo, da meta com prazo, da água, do sono, da comida e das oito caras do Kilo. Todos terminam agora, em qualquer dia da semana em que a pessoa abrir.
import { MAIOR_META, META_DE_COMECO } from '../nucleo/agua.js';
import { diasDaSemana, domingoDe, somaSemanas } from '../nucleo/calendario.js';
import { chaveDoDia, dataDaChave } from '../nucleo/datas.js';
import { montaMeta } from '../nucleo/meta-com-prazo.js';
import { ALGUMAS, CAFE_E_ALMOCO, DIETA_ATE_O_ALMOCO, DIETA_INTEIRA, FALTA_A_JANTA, SEGUE_A_DIETA, SEM_DIETA, SO_O_CAFE } from './comidas-de-exemplo.js';
import { montaExemplo } from './exemplo.js';
import { noiteBoa, noiteCurta, noiteDeitar, noiteDormindo, noiteFaltou, noitesBoas } from './noites-de-exemplo.js';

/** Segunda, quarta e sexta. */
const DIAS = [1, 3, 5], MEIO_DIA = 12 * 3600e3;
/** Em minutos desde a meia-noite: veja horaDoDia, em nucleo/hora-do-dia.js. */
const NOVE_DA_MANHA = 9 * 60, TRES_DA_TARDE = 15 * 60;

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

/** Um treino de cinco exercícios que acabou agora. Logo depois da meia-noite ele é mais curto, para caber inteiro no dia. */
function feitoAgora(agora) {
  const passo = Math.floor(Math.min(9 * 6e4, (agora - new Date(agora).setHours(0, 0, 0, 0)) / 6));
  return { quando: agora - 6 * passo, jiu: false, passo };
}

const seguidas = (quantas) => Array.from({ length: quantas }, () => 3);

/** Ficar forte em 3 meses, começada há tantas semanas. */
const metaDe3Meses = (atual, atras) => ({ metaComPrazo: montaMeta({ id: 'meta-de-exemplo', tipo: 'forte', semanas: 12, criadaEm: somaSemanas(atual, -atras) }) });

/** Os outros dias desta semana, os que já passaram primeiro. No começo dela entram também os que ainda vêm: a demonstração mostra os mesmos números em qualquer dia. */
function outrosDias(atual, agora) {
  const hoje = chaveDoDia(agora), semana = diasDaSemana(atual);
  return [...semana.filter((dia) => dia < hoje), ...semana.filter((dia) => dia > hoje)];
}
const nestesDias = (dias, oQue) => Object.fromEntries(dias.map((dia) => [dia, oQue(dia)]));
/** O dia que ainda vem tem a maior meta que existe: mudar a meta no plano não esvazia ele. */
const aguaCheia = (hoje) => (dia) => ({ agua: { exemplo: dia < hoje ? META_DE_COMECO : MAIOR_META } });

/** Cinco anilhas, dois treinos, quatro dias de água, três de dieta e cinco de sono. Hoje falta metade da água e da comida. */
function metaComODia(atual, agora) {
  const outros = outrosDias(atual, agora);
  return {
    dias: [...passadas(atual, seguidas(7)), ...doisNestaSemana(atual, agora)], ajustes: { deloadAdiado: atual, ...metaDe3Meses(atual, 5), ...SEGUE_A_DIETA },
    copos: 4, comida: DIETA_ATE_O_ALMOCO, noite: noitesBoas(agora, outros.slice(0, 4)),
    outros: { agua: nestesDias(outros.slice(0, 4), aguaCheia(chaveDoDia(agora))), comidas: nestesDias(outros.slice(0, 3), () => DIETA_INTEIRA) },
  };
}

/** Às 15 horas, longe da hora do treino, com tudo em ordem. Cada cara muda o que falta nela. */
const cara = ({ copos = 4, comida = CAFE_E_ALMOCO, ajustes = SEM_DIETA, dormiu = noiteBoa } = {}) =>
  (atual, agora) => ({ dias: passadas(atual, seguidas(2)), ajustes, copos, comida, noite: dormiu(agora) });
const SEDE = { copos: 2 }, FOME = { comida: SO_O_CAFE }, SONO = { dormiu: noiteCurta };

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
  /** A meta com a semana de treinos, água, dieta e sono. */
  'meta-dia': metaComODia,
  /** A manhã, a qualquer hora, sem nenhum copo. */
  'agua-manha': (atual) => ({ dias: passadas(atual, seguidas(2)), ajustes: { sempreAs: NOVE_DA_MANHA } }),
  /** O treino por fazer e metade da água. */
  'agua-metade': (atual) => ({ dias: passadas(atual, seguidas(2)), ajustes: {}, copos: 4 }),
  /** O treino de hoje feito, e falta um copo para o dia completo. */
  'agua-quase': (atual) => ({ dias: passadas(atual, seguidas(2)), ajustes: {}, copos: 7, treinouHoje: true }),
  /** O dia cheio, e a hora de deitar chegando. */
  'sono-noite': (atual, agora) => ({ dias: passadas(atual, seguidas(2)), ajustes: {}, copos: 8, treinouHoje: true, noite: noiteDeitar(agora) }),
  /** Dormindo, antes da hora de acordar. */
  'sono-dormindo': (atual, agora) => ({ dias: passadas(atual, seguidas(2)), ajustes: {}, noite: noiteDormindo(agora) }),
  /** Passou da hora de acordar, e faltou o "Acordei!". */
  'sono-faltou': (atual, agora) => ({ dias: passadas(atual, seguidas(2)), ajustes: {}, noite: noiteFaltou(agora) }),
  /** Sem dieta, com nada anotado e sem ter respondido à pergunta. */
  'comida-livre': (atual) => ({ dias: passadas(atual, seguidas(2)), ajustes: {}, copos: 4, comida: {} }),
  /** Com dieta, e faltam o lanche e a janta. */
  'comida-dieta': (atual) => ({ dias: passadas(atual, seguidas(2)), ajustes: SEGUE_A_DIETA, copos: 4, comida: ALGUMAS }),
  /** O treino e a água feitos, e falta a janta para o dia completo. */
  'comida-quase': (atual) => ({ dias: passadas(atual, seguidas(2)), ajustes: SEM_DIETA, copos: 8, treinouHoje: true, comida: FALTA_A_JANTA }),
  /** As oito caras do Kilo. Só a da fome segue uma dieta. */
  'cara-forte': cara(),
  'cara-sede': cara(SEDE),
  'cara-fome': cara({ ...FOME, ajustes: SEGUE_A_DIETA }),
  'cara-sono': cara(SONO),
  'cara-sede-fome': cara({ ...SEDE, ...FOME }),
  'cara-sede-sono': cara({ ...SEDE, ...SONO }),
  'cara-fome-sono': cara({ ...FOME, ...SONO }),
  'cara-tudo': cara({ ...SEDE, ...FOME, ...SONO }),
};

export const ehHistoria = (qual) => Object.hasOwn(HISTORIAS, qual);

/** Com o Sono ligado, a noite tomaria o lugar da tela que as outras demonstrações mostram, e com a Comida o dia delas não ficaria completo: cada um só começa ligado nas suas. Com copos, são sempre 15 horas: a sede e a fome mudam com a hora. */
export function cadernoDaHistoria(qual, agora) {
  const { dias, ajustes, treinouHoje, noite, comida, copos } = HISTORIAS[qual](domingoDe(agora), agora), antes = dias.map((quando) => ({ quando, jiu: false }));
  const caderno = montaExemplo(treinouHoje ? [...antes, feitoAgora(agora)] : antes);
  const doSono = noite ? { horaDeAcordar: { valor: noite.hora, quando: 1 } } : { sonoLigado: { valor: false, quando: 1 } };
  const daComida = comida ? {} : { comidaLigada: { valor: false, quando: 1 } };
  return { ...caderno, settings: { ...caderno.settings, ...(copos ? { sempreAs: TRES_DA_TARDE } : {}), ...doSono, ...daComida, ...ajustes } };
}

/** Os copos de hoje e os dos outros dias, se a história tem, como o aparelho guarda: veja cuidados.js. */
export function aguaDaHistoria(qual, agora) {
  const { copos, outros } = HISTORIAS[qual](domingoDe(agora), agora);
  return { dias: { ...outros?.agua, ...(copos ? { [chaveDoDia(agora)]: { agua: { exemplo: copos } } } : {}) }, naConta: {} };
}

/** Os sonos, como o aparelho guarda: veja sono.js. */
export const sonoDaHistoria = (qual, agora) => ({ sonos: HISTORIAS[qual](domingoDe(agora), agora).noite?.sonos ?? {}, naConta: {} });

/** As refeições, do mesmo jeito: veja comida.js. */
export function comidaDaHistoria(qual, agora) {
  const { comida, outros } = HISTORIAS[qual](domingoDe(agora), agora);
  return { comidas: { ...outros?.comidas, ...(comida ? { [chaveDoDia(agora)]: comida } : {}) }, naConta: {} };
}
