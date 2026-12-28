// O caderno de exemplo da demonstração: quatro semanas de três treinos, com um treino fraco e jiu-jitsu aos sábados.
import { chaveDoDia } from '../nucleo/datas.js';
import { configuracao } from '../nucleo/tecnicas.js';
import { ajustesDosHabitos } from './habitos-de-exemplo.js';

const DIA = 864e5, NOVE_MINUTOS = 9 * 6e4;

// nome, técnica, séries ou blocos, reps, descanso, meta e a carga da primeira vez
const TREINOS = [
  ['wA', 'Treino A · Peito e ombro', [
    ['Supino inclinado com halteres', 'normal', 3, 10, 90, 0, 22],
    ['Crucifixo na máquina', 'muscle', 6, 4, 10, 20, 45],
    ['Desenvolvimento com halteres', 'normal', 3, 10, 90, 0, 16],
    ['Elevação lateral', 'restpause', 3, 0, 15, 20, 8],
    ['Esteira', 'time', 1, 0, 0, 20],
  ]],
  ['wB', 'Treino B · Costas', [
    ['Puxada frontal', 'normal', 3, 10, 90, 0, 55],
    ['Remada curvada', 'cluster', 5, 3, 20, 20, 60],
    ['Remada baixa', 'normal', 3, 12, 75, 8, 50],
    ['Rosca direta', 'muscle', 6, 4, 10, 20, 14],
  ]],
  ['wC', 'Treino C · Pernas', [
    ['Agachamento livre', 'normal', 4, 8, 120, 0, 60],
    ['Leg press', 'cluster', 5, 3, 20, 20, 160],
    ['Cadeira extensora', 'muscle', 6, 4, 10, 20, 40],
    ['Panturrilha em pé', 'restpause', 3, 0, 15, 20, 70],
  ]],
];

const GOLPES = [['Triângulo', 'Raspagem'], ['Armlock'], ['Passagem de guarda', 'Mata-leão'], []];
const NOTAS = [
  'A passagem toreando: controla as calças, gira o quadril e cola no lado.',
  'Ajuste do triângulo: puxa a cabeça e angula antes de fechar.',
  null,
  'Defesa da montada: ponte e cotovelo no joelho.',
];

const soma = (reps) => reps.reduce((a, b) => a + b, 0);
const cargaMenor = (carga) => Math.round(carga * 0.9);

function doCardio(exercicio, vez, fraco) {
  const total = fraco ? 14 : 20 + vez * 2;
  return { total, verdict: total >= exercicio.goal ? 'up' : 'keep', km: +(total * 0.11).toFixed(1) };
}

function dasSeries({ reps: alvo, blocks }, carga, vez, fraco) {
  const reps = fraco ? [alvo, alvo - 2, alvo - 4] : [alvo, alvo, vez % 2 ? alvo : alvo - 1];
  while (reps.length < blocks) reps.push(alvo - (fraco ? 3 : 0));
  const falha = reps.findIndex((r) => r < alvo), fechou = falha === -1;
  const sobe = (carga >= 10 ? 1 : 0.5) * (carga >= 20 ? 2 : 1);
  return {
    reps, loads: reps.map(() => carga), failBlock: fechou ? null : falha + 1, verdict: fechou ? 'up' : fraco ? 'down' : 'keep',
    next: fechou ? carga + sobe : fraco ? cargaMenor(carga) : carga,
  };
}

function dosBlocos({ reps: alvo, blocks, tech }, carga, vez, fraco) {
  const falha = fraco ? 2 : vez % 2 ? null : blocks - 1;
  const reps = Array.from({ length: blocks }, (_, i) => (falha && i + 1 >= falha ? Math.max(1, alvo - 1 - (i + 1 - falha)) : alvo));
  if (tech === 'muscle' && !falha) reps[blocks - 1] = alvo * 2 + 1;
  return {
    reps, failBlock: falha, verdict: !falha ? 'up' : fraco ? 'down' : 'keep',
    next: !falha ? carga + 2 : fraco ? cargaMenor(carga) : carga,
  };
}

function ateAFalha({ goal }, carga, vez, fraco) {
  const reps = fraco ? [7, 3, 2] : [9 + vez % 2, 6, 5], bateu = soma(reps) >= goal;
  return { reps, verdict: bateu ? 'up' : 'keep', next: bateu ? carga + 1 : carga };
}

function registroDe(exercicio, cargaInicial, vez, fraco) {
  const cfg = configuracao(exercicio);
  const emBranco = { name: exercicio.name, tech: exercicio.tech, cfg, load: null, reps: [], total: 0, verdict: 'keep', failBlock: null, next: null };
  if (cfg.mode === 'time') return { ...emBranco, ...doCardio(exercicio, vez, fraco) };
  const load = Math.round((cargaInicial + vez * (cargaInicial >= 40 ? 2.5 : 1)) * 2) / 2;
  const jeito = { sets: dasSeries, fixed: dosBlocos, count: ateAFalha }[cfg.mode];
  const feito = jeito(exercicio, load, vez, fraco);
  return { ...emBranco, load, ...feito, total: soma(feito.reps) };
}

/** Os dias até ontem: treino de segunda a sexta com folgas, jiu-jitsu em sábados alternados. */
function agendaAte(agora) {
  const hoje = new Date(agora), dias = [];
  hoje.setHours(19, 10, 0, 0);
  for (let atras = 26; atras >= 1; atras--) {
    const quando = hoje.getTime() - atras * DIA, diaDaSemana = new Date(quando).getDay();
    if (diaDaSemana === 0 || (diaDaSemana === 3 && atras > 14)) continue;
    if (diaDaSemana !== 6) dias.push({ quando, jiu: false });
    else if (atras % 2) dias.push({ quando, jiu: true });
  }
  return dias;
}

const jiuJitsu = (id, quando, vez) => ({
  id, kind: 'free', wid: null, name: 'Jiu-jitsu', startedAt: quando, closedAt: quando, minutes: 90, note: NOTAS[vez % 4],
  details: { tipo: 'bjj', kimono: vez % 3 !== 2, rolas: 4 + (vez * 3) % 5, golpes: GOLPES[vez % 4] },
});

/** O que o app guardaria depois destes dias. fraco é o lugar do dia fraco, se tem um. passo é o tempo de cada exercício. */
export function montaExemplo(dias, fracoEm = null) {
  let ultimo = 0;
  const novoId = (letra) => `${letra}${++ultimo}`;
  const cargas = new Map(), logs = [], sessions = [];
  const workouts = TREINOS.map(([id, name, exercicios]) => ({
    id, name, exercises: exercicios.map(([nome, tech, blocks, reps, rest, goal, carga]) => {
      const exercicio = { id: novoId('e'), name: nome, tech, blocks, reps, rest, goal };
      cargas.set(exercicio.id, carga);
      return exercicio;
    }),
  }));
  let treinos = 0, lutas = 0;
  dias.forEach(({ quando, jiu, passo = NOVE_MINUTOS }, i) => {
    if (jiu) return sessions.push(jiuJitsu(novoId('s'), quando, lutas++));
    const treino = workouts[treinos % 3], vez = Math.floor(treinos++ / 3), fraco = i === fracoEm;
    const rodada = { id: novoId('s'), wid: treino.id, name: treino.name, startedAt: quando, closedAt: quando + (treino.exercises.length + 1) * passo, below: fraco };
    if (fraco) Object.assign(rodada, { reasons: ['sono', 'cansaco'], reasonNote: 'plantão no trabalho' });
    treino.exercises.forEach((exercicio, k) => {
      const ts = quando + (k + 1) * passo;
      logs.push({ id: novoId('l'), ts, day: chaveDoDia(ts), wid: treino.id, sid: rodada.id, eid: exercicio.id, ...registroDe(exercicio, cargas.get(exercicio.id), vez, fraco) });
    });
    return sessions.push(rodada);
  });
  return { workouts, logs, sessions, settings: { sound: false, voice: false, hideHow: false, seeded: true } };
}

/** Quatro semanas de treino, com um dia fraco na última, e um hábito. */
export function cadernoDeExemplo(agora) {
  const dias = agendaAte(agora), caderno = montaExemplo(dias, dias.length - 5);
  return { ...caderno, settings: { ...caderno.settings, ...ajustesDosHabitos(agora) } };
}
