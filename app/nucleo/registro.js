// O registro de um exercício feito: o que fica anotado no caderno.
import { chaveDoDia } from './datas.js';
import { avalia } from './progressao.js';
import { configuracao } from './tecnicas.js';

/** A carga que conta: nas séries normais, a da primeira série. */
export const cargaDaSerie = (cfg, serie) => (cfg.mode === 'sets' ? serie.loads[0] ?? null : serie.load);

/** Até a falha, começa da vez passada. Sem ela, 10 no primeiro bloco e 3 a menos em cada um dos outros. */
export function repsProvaveis(anterior, reps, i) {
  if (anterior?.reps?.[i] != null) return anterior.reps[i];
  return i === 0 ? 10 : Math.max(1, (reps[i - 1] || 4) - 3);
}

export function montaRegistro({ id, agora, sid, exercicio, serie }) {
  const cfg = configuracao(exercicio, serie.leve), cardio = cfg.mode === 'time';
  const load = cardio ? null : cargaDaSerie(cfg, serie);
  const { total, verdict, failBlock, next } = avalia(cfg, serie.reps, load, serie.minutes);
  const registro = {
    id, ts: agora, day: chaveDoDia(agora), wid: serie.wid, sid, eid: exercicio.id, name: exercicio.name, tech: exercicio.tech, cfg,
    load, reps: cardio ? [] : serie.reps.slice(), total, verdict, failBlock, next,
  };
  if (cfg.mode === 'sets') registro.loads = serie.loads.slice();
  if (cardio && serie.km != null) registro.km = serie.km;
  return registro;
}
