// Do caderno para as linhas do banco e de volta.
export const TABELAS = ['workouts', 'exercises', 'sessions', 'exercise_logs']; // ordem de gravar. Apagar é ao contrário

const dataIso = (ms) => (ms == null ? null : new Date(ms).toISOString());
const emMs = (iso) => (iso == null ? null : Date.parse(iso));
const numeroOuNada = (v) => (v == null || v === '' || !Number.isFinite(+v) ? null : +v);
const inteiro = (v, senao = 0) => (Number.isFinite(+v) ? Math.round(+v) : senao);
const diaDe = (ms) => new Date(ms).toLocaleDateString('sv-SE');

const ordenaChaves = (_, valor) => (valor && typeof valor === 'object' && !Array.isArray(valor)
  ? Object.fromEntries(Object.keys(valor).sort().map((chave) => [chave, valor[chave]]))
  : valor);
/** JSON com as chaves em ordem: o banco não guarda a ordem, e é este texto que se compara. */
export const emTexto = (valor) => JSON.stringify(valor === undefined ? null : valor, ordenaChaves);

const linhaDoTreino = (w) => ({ id: w.id, name: w.name || '', position: inteiro(w.position), example: Boolean(w.example) });

const linhaDoExercicio = (e) => ({
  id: e.id, workout_id: e.workout_id, name: e.name || '', tech: e.tech, blocks: inteiro(e.blocks, 1), reps: inteiro(e.reps),
  rest: inteiro(e.rest), goal: inteiro(e.goal), position: inteiro(e.position),
});

/** Atividade avulsa não usa o motivo da queda: ali vai a ficha dela (jiu-jitsu: kimono, rolas, golpes) em JSON. */
function notaDaRodada(s) {
  if (s.kind === 'free') return s.details ? emTexto(s.details) : null;
  return s.reasonNote || null;
}

const linhaDaRodada = (s) => ({
  id: s.id, kind: s.kind === 'free' ? 'free' : 'workout', workout_id: s.wid ?? null, name: s.name ?? null,
  started_at: dataIso(s.startedAt), closed_at: dataIso(s.closedAt), minutes: numeroOuNada(s.minutes), note: s.note || null,
  below: Boolean(s.below), below_reasons: Array.isArray(s.reasons) ? [...s.reasons] : [], below_note: notaDaRodada(s),
});

const linhaDoRegistro = (l) => ({
  id: l.id, session_id: l.sid, workout_id: l.wid ?? null, exercise_id: l.eid ?? null, done_at: dataIso(l.ts), day: l.day || diaDe(l.ts),
  name: l.name ?? null, tech: l.tech, cfg: l.cfg || {}, load: numeroOuNada(l.load),
  loads: Array.isArray(l.loads) ? l.loads.map(numeroOuNada) : null, reps: (l.reps || []).map((r) => inteiro(r)),
  total: numeroOuNada(l.total) ?? 0, km: numeroOuNada(l.km), verdict: l.verdict || null, fail_block: l.failBlock ?? null,
  next_load: numeroOuNada(l.next),
});

function fichaDaRodada(linha) {
  if (linha.kind !== 'free' || linha.below_note?.[0] !== '{') return null;
  try {
    return JSON.parse(linha.below_note);
  } catch {
    return null;
  }
}

const rodadaDaLinha = (r) => ({
  id: r.id, kind: r.kind, wid: r.workout_id, name: r.name, startedAt: emMs(r.started_at), closedAt: emMs(r.closed_at),
  minutes: numeroOuNada(r.minutes), note: r.note, below: Boolean(r.below), reasons: r.below_reasons || [],
  reasonNote: r.kind === 'free' ? null : r.below_note, details: fichaDaRodada(r),
});

const registroDaLinha = (r) => ({
  id: r.id, sid: r.session_id, wid: r.workout_id, eid: r.exercise_id, ts: emMs(r.done_at), day: r.day, name: r.name, tech: r.tech,
  cfg: r.cfg || {}, load: numeroOuNada(r.load), loads: Array.isArray(r.loads) ? r.loads.map(numeroOuNada) : null, reps: r.reps || [],
  total: numeroOuNada(r.total) ?? 0, km: numeroOuNada(r.km), verdict: r.verdict, failBlock: r.fail_block, next: numeroOuNada(r.next_load),
});

/** O que vem do banco passa pelo mesmo molde do que sai do aparelho, para comparar igual com igual. */
export const NO_MOLDE = {
  workouts: linhaDoTreino,
  exercises: linhaDoExercicio,
  sessions: (linha) => linhaDaRodada(rodadaDaLinha(linha)),
  exercise_logs: (linha) => linhaDoRegistro(registroDaLinha(linha)),
};

const porId = (linhas) => new Map(linhas.map((linha) => [linha.id, linha]));

/** O caderno em linhas: { tabela: Map de id para a linha }. */
export const emLinhas = (caderno) => ({
  workouts: porId(caderno.workouts.map((treino, position) => linhaDoTreino({ ...treino, position }))),
  exercises: porId(caderno.workouts.flatMap((treino) => treino.exercises
    .map((exercicio, position) => linhaDoExercicio({ ...exercicio, workout_id: treino.id, position })))),
  sessions: porId(caderno.sessions.map(linhaDaRodada)),
  exercise_logs: porId(caderno.logs.map(linhaDoRegistro)),
});

const porPosicao = (a, b) => a.position - b.position;

/** Troca o conteúdo do caderno pelo que está nas linhas. */
export function poeNoCaderno(caderno, linhas) {
  const exercicios = [...linhas.exercises.values()].sort(porPosicao);
  caderno.workouts = [...linhas.workouts.values()].sort(porPosicao).map(({ id, name, example }) => ({
    id, name, example,
    exercises: exercicios.filter((exercicio) => exercicio.workout_id === id).map(({ workout_id, position, ...exercicio }) => exercicio),
  }));
  caderno.sessions = [...linhas.sessions.values()].map(rodadaDaLinha);
  caderno.logs = [...linhas.exercise_logs.values()].filter((linha) => linhas.sessions.has(linha.session_id))
    .map(registroDaLinha).sort((a, b) => a.ts - b.ts);
}
