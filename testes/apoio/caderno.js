// Pedaços de caderno para os testes, já com os campos que o app guarda.
import { configuracao, TECNICAS } from '../../app/nucleo/tecnicas.js';

/** exercicio('normal', { goal: 5 }) dá séries normais com faixa de reps a partir de 5. */
export function exercicio(tech = 'normal', mudancas = {}) {
  const { blocks, reps, rest, goal } = TECNICAS[tech];
  return { id: 'supino', name: 'Supino', tech, blocks, reps: reps || 4, rest, goal, ...mudancas };
}

export function registro(mudancas = {}) {
  const tech = mudancas.tech || 'normal', reps = mudancas.reps || [10, 10, 10];
  return {
    id: 'r1', ts: new Date(2026, 9, 20, 10).getTime(), day: '2026-10-20', wid: 'peito', sid: 'rodada-1', eid: 'supino', name: 'Supino', tech,
    cfg: configuracao(exercicio(tech)), load: 40, reps, total: reps.reduce((a, b) => a + b, 0), verdict: 'up', failBlock: null, next: 42, ...mudancas,
  };
}

export const rodada = (mudancas = {}) => ({ id: 'rodada-1', wid: 'peito', name: 'Peito', startedAt: new Date(2026, 9, 20, 9).getTime(), closedAt: null, ...mudancas });

export const caderno = (mudancas = {}) => ({
  pessoa: { id: 'pessoa-1', email: 'ana@teste.app' },
  workouts: [{ id: 'peito', name: 'Peito', exercises: [exercicio()] }],
  logs: [], sessions: [], settings: { sound: true, voice: true, hideHow: false, seeded: true, theme: 'auto' }, ...mudancas,
});
