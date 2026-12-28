// Sobe, mantém ou baixa a carga.
import { blocoDoMeio } from './tecnicas.js';

function proximaCarga(carga, parte, sentido) {
  const passo = carga >= 10 ? 1 : 0.5;
  let nova = carga * (1 + sentido * parte);
  nova = nova >= 20 ? Math.round(nova) : Math.round(nova * 2) / 2;
  return sentido > 0 ? Math.max(nova, carga + passo) : Math.max(0, Math.min(nova, carga - passo));
}

/** Séries normais. Parar antes com séries boas não é queda: só baixa se ficaram longe do alvo ou abaixo da faixa. */
function avaliaSeries(cfg, reps, total) {
  const falha = reps.findIndex((r) => r < cfg.reps);
  const failBlock = falha === -1 ? null : falha + 1;
  if (reps.length >= cfg.blocks && falha === -1) return { failBlock, verdict: 'up', big: reps.every((r) => r >= cfg.reps + 3) };
  const media = total / Math.max(1, reps.length);
  return { failBlock, verdict: media < (cfg.repsMin || cfg.reps * 0.75) ? 'down' : 'keep' };
}

function avaliaBlocos(cfg, reps) {
  let falha = reps.findIndex((r) => r < cfg.reps);
  if (falha === -1 && reps.length < cfg.blocks) falha = reps.length;
  if (falha === -1) return { verdict: 'up', big: cfg.lastMax && (reps.at(-1) || 0) >= cfg.reps * 2 };
  return { failBlock: falha + 1, verdict: falha + 1 < blocoDoMeio(cfg) ? 'down' : 'keep' };
}

/** O veredito: verdict (up, keep, down), a carga da próxima vez (next) e onde falhou (failBlock). O treino leve não muda a carga. */
export function avalia(cfg, reps, carga, minutos) {
  if (cfg.mode === 'time') {
    const total = +minutos || 0;
    return { total, verdict: total >= cfg.goal ? 'up' : 'keep', failBlock: null, next: null, big: false };
  }
  const total = reps.reduce((soma, r) => soma + (+r || 0), 0);
  const veredito = { total, verdict: 'keep', failBlock: null, next: carga ?? null, big: false };
  if (cfg.mode === 'count') veredito.verdict = total >= cfg.goal ? 'up' : 'keep';
  else Object.assign(veredito, cfg.mode === 'sets' ? avaliaSeries(cfg, reps, total) : avaliaBlocos(cfg, reps));
  if (cfg.leve) return { ...veredito, verdict: 'keep', big: false };
  if (carga && veredito.verdict === 'up') veredito.next = proximaCarga(carga, veredito.big ? 0.1 : 0.05, 1);
  if (carga && veredito.verdict === 'down') veredito.next = proximaCarga(carga, 0.1, -1);
  return veredito;
}
