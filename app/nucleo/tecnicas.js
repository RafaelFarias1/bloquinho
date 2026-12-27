// As técnicas. mode: sets (séries normais), fixed (blocos de reps fixas),
// count (blocos até a falha) e time (cronômetro, para cardio).
// Os nomes em inglês são os que ficam guardados junto de cada treino.
import { tempoDeDescanso } from './datas.js';

/** O bloco do meio: falhar nele ou no seguinte é a zona certa. */
export const blocoDoMeio = (cfg) => Math.max(1, Math.ceil(cfg.blocks / 2));

export const TECNICAS = {
  normal: {
    nome: 'Séries normais', cor: '--pen', mode: 'sets', lastMax: false, blocks: 3, reps: 10, rest: 90, goal: 0,
    regra: (c) => c.repsMin
      ? `${c.blocks} séries de ${c.repsMin} a ${c.reps} reps com ${tempoDeDescanso(c.rest)} de descanso entre elas. Dá pra mudar a carga de uma série pra outra. Chegou nas ${c.reps} reps em todas? Sobe a carga. Ficou abaixo de ${c.repsMin}? Baixa.`
      : `${c.blocks} séries de ${c.reps} reps com ${tempoDeDescanso(c.rest)} de descanso entre elas. Dá pra mudar a carga de uma série pra outra. Fechou todas com ${c.reps} reps? Sobe a carga.`,
    primeiraVez: (c) => c.repsMin
      ? `escolhe uma carga que dá pra fazer entre ${c.repsMin} e ${c.reps} reps`
      : `escolhe uma carga que dá pra fazer ${c.reps} reps com 1 ou 2 de sobra`,
  },
  muscle: {
    nome: 'Muscle Round', cor: '--stamp', mode: 'fixed', lastMax: true, blocks: 6, reps: 4, rest: 10, goal: 20,
    regra: (c) => `${c.blocks} blocos de ${c.reps} reps com ${tempoDeDescanso(c.rest)} de descanso. Carga de 8 a 12 reps. O ideal é falhar entre o ${blocoDoMeio(c)}º e o ${blocoDoMeio(c) + 1}º bloco. Chegou no ${c.blocks}º? Vai até a falha.`,
    primeiraVez: () => 'escolhe uma carga que você faria de 8 a 12 reps direto',
  },
  cluster: {
    nome: 'Cluster set', cor: '--ok', mode: 'fixed', lastMax: false, blocks: 5, reps: 3, rest: 20, goal: 20,
    regra: (c) => `${c.blocks} blocos de ${c.reps} reps com ${tempoDeDescanso(c.rest)} de descanso. Carga pesada, de umas 5 a 6 reps. Fechou todos os blocos? Sobe a carga.`,
    primeiraVez: () => 'escolhe uma carga que você faria umas 5 ou 6 reps direto',
  },
  restpause: {
    nome: 'Rest-pause', cor: '--print', mode: 'count', lastMax: false, blocks: 3, reps: 0, rest: 15, goal: 20,
    regra: (c) => `Vai até a falha, descansa ${tempoDeDescanso(c.rest)} e continua, ${c.blocks} blocos no total. Anota as reps de cada um. Somou ${c.goal} reps? Sobe a carga.`,
    primeiraVez: () => 'escolhe uma carga que você faria de 8 a 10 reps direto',
  },
  time: {
    nome: 'Tempo (cardio)', cor: '--orange', mode: 'time', lastMax: false, blocks: 1, reps: 0, rest: 0, goal: 20,
    regra: (c) => `Esteira, bike, corrida, prancha: o app marca o tempo e avisa quando bater a meta de ${c.goal} min. No fim, dá pra anotar a distância.`,
    primeiraVez: (c) => `vai no seu ritmo, a meta é ${c.goal} min`,
  },
};

export const LIMITES = { blocks: [1, 12], reps: [1, 50], rest: [3, 600], goal: [1, 300] };

export const tecnicaDe = (exercicio) => TECNICAS[exercicio.tech] || TECNICAS.normal;

/**
 * A técnica com os números deste exercício. É o que fica guardado em cada registro.
 * Séries normais podem ter faixa de reps (5 a 9): o mínimo mora em goal, que essa técnica não usa (0 = reps fixas).
 */
export function configuracao(exercicio) {
  const tecnica = tecnicaDe(exercicio), reps = exercicio.reps || 4;
  const temFaixa = tecnica.mode === 'sets' && exercicio.goal > 0 && exercicio.goal < reps;
  return {
    tech: exercicio.tech, mode: tecnica.mode, lastMax: tecnica.lastMax, blocks: exercicio.blocks, reps, rest: exercicio.rest,
    goal: exercicio.goal || tecnica.goal, repsMin: temFaixa ? exercicio.goal : null,
  };
}

export const textoDasReps = (cfg) => (cfg.repsMin ? `${cfg.repsMin} a ${cfg.reps}` : `${cfg.reps}`);

/** Abaixo destas reps a série conta como falha. */
export const minimoDeReps = (cfg) => (cfg.mode === 'sets' && cfg.repsMin ? cfg.repsMin : cfg.reps);

export function resumoDaTecnica(cfg) {
  if (cfg.mode === 'time') return `meta de ${cfg.goal} min`;
  const descanso = `${tempoDeDescanso(cfg.rest)} de descanso`;
  if (cfg.mode === 'count') return `${cfg.blocks} blocos até a falha · ${descanso} · meta de ${cfg.goal} reps`;
  return `${cfg.blocks} ${cfg.mode === 'sets' ? 'séries' : 'blocos'} × ${textoDasReps(cfg)} reps · ${descanso}`;
}

/** Bloco é masculino, série é feminina: as frases mudam junto. */
const BLOCO = { um: 'bloco', varios: 'blocos', letra: 'B', proximo: 'próximo', ultimo: 'o último', fim: 'Fim da série!', fimFalado: 'Fim da série.', unico: 'Bloco único. Vai!' };
const SERIE = { um: 'série', varios: 'séries', letra: 'S', proximo: 'próxima', ultimo: 'a última', fim: 'Fim do exercício!', fimFalado: 'Fim do exercício.', unico: 'Série única. Vai!' };
export const unidadeDe = (cfg) => (cfg.mode === 'sets' ? SERIE : BLOCO);
