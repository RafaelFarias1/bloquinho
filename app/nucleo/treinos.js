// Os treinos montados: achar, criar e mudar um exercício.
import { limita } from './numeros.js';
import { LIMITES, TECNICAS, tecnicaDe } from './tecnicas.js';

export const treinoDe = (caderno, wid) => caderno.workouts.find((treino) => treino.id === wid);
export const exercicioDe = (caderno, wid, eid) => treinoDe(caderno, wid)?.exercises.find((exercicio) => exercicio.id === eid);
export const registrosDoExercicio = (caderno, eid) => caderno.logs.filter((registro) => registro.eid === eid);
export const ultimoRegistro = (caderno, eid) => registrosDoExercicio(caderno, eid).at(-1);

/** "Treino C · Pernas" vira { titulo: 'Pernas', rotulo: 'Treino C' }. Os outros nomes ficam inteiros no título. */
export function nomeEmPartes({ name }) {
  const [, rotulo, titulo] = /^(treino \S+)\s+[·:–-]\s+(.+)$/i.exec(name.trim()) || [];
  return titulo ? { titulo, rotulo } : { titulo: name.trim() || 'Treino sem nome', rotulo: '' };
}

const numerosDaTecnica = (tech) => {
  const { blocks, reps, rest, goal } = TECNICAS[tech];
  return { blocks, reps: reps || 4, rest, goal };
};

export const novoExercicio = (id, name, tech = 'normal') => ({ id, name, tech, ...numerosDaTecnica(tech) });

/** O treino que aparece numa conta nova. novoId dá um id diferente a cada chamada. */
export const treinoDeExemplo = (novoId) => ({
  id: novoId(), name: 'Treino A', example: true, exercises: [
    novoExercicio(novoId(), 'Supino inclinado com halteres'),
    novoExercicio(novoId(), 'Puxada frontal'),
    novoExercicio(novoId(), 'Cadeira extensora', 'muscle'),
    novoExercicio(novoId(), 'Elevação lateral'),
    novoExercicio(novoId(), 'Esteira', 'time'),
  ],
});

export const mudaTecnica = (exercicio, tech) => Object.assign(exercicio, { tech, ...numerosDaTecnica(tech) });

/** Liga ou desliga a faixa de reps das séries normais. */
export function mudaFaixa(exercicio, comFaixa) {
  if (!comFaixa) {
    exercicio.goal = 0;
    return;
  }
  exercicio.reps = Math.max(2, exercicio.reps);
  exercicio.goal = limita(exercicio.reps - 4, 1, exercicio.reps - 1);
}

/** Muda um número do exercício. Na faixa, o mínimo fica sempre abaixo do máximo. */
export function mudaNumero(exercicio, campo, valor) {
  const [menor, maior] = LIMITES[campo];
  exercicio[campo] = limita(Number.isFinite(valor) ? valor : exercicio[campo], menor, maior);
  const temFaixa = tecnicaDe(exercicio).mode === 'sets' && exercicio.goal > 0;
  if (!temFaixa || exercicio.goal < exercicio.reps) return;
  if (campo === 'reps') exercicio.reps = Math.min(LIMITES.reps[1], exercicio.goal + 1);
  if (campo === 'goal') exercicio.goal = exercicio.reps - 1;
}

/** Troca de lugar com o exercício de cima. Diz se mudou alguma coisa. */
export function sobeExercicio(treino, eid) {
  const i = treino.exercises.findIndex((exercicio) => exercicio.id === eid);
  if (i <= 0) return false;
  [treino.exercises[i - 1], treino.exercises[i]] = [treino.exercises[i], treino.exercises[i - 1]];
  return true;
}
