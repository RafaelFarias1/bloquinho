// O plano de hoje para um exercício, a partir da última vez.
import { diaEMes } from './datas.js';
import { numero } from './numeros.js';
import { resumoDoRegistro } from './progresso.js';
import { configuracao, tecnicaDe } from './tecnicas.js';
import { ultimoRegistro } from './treinos.js';

/** A frase de hoje quando a carga se mantém. */
function repete(cfg, ultimo, quando, comCarga) {
  if (ultimo.cfg?.mode === 'count') {
    return { antes: `Em ${quando}: ${ultimo.total} reps${comCarga}.`, hoje: `Hoje: mesma carga, tenta ${ultimo.total + 1} ou mais.` };
  }
  if (ultimo.cfg?.mode === 'sets') {
    const alvo = cfg.repsMin ? `chegar nas ${cfg.reps} em todas` : `fechar ${cfg.blocks} × ${cfg.reps}`;
    return { antes: `Em ${quando}: ${ultimo.reps.join('·')} reps${comCarga}.`, hoje: `Hoje: mesma carga, tenta ${alvo}.` };
  }
  return {
    antes: `Em ${quando} você falhou no ${ultimo.failBlock}º bloco${comCarga}.`,
    hoje: `Hoje: mesma carga, tenta passar do ${ultimo.failBlock}º.`,
  };
}

/** carga sugerida, o que rolou antes e o que fazer hoje (null na primeira vez). O treino leve só muda o que fazer hoje. */
export function planoDeHoje(caderno, exercicio, leve = false) {
  const plano = planoNormal(caderno, exercicio), { mode } = configuracao(exercicio);
  if (!leve || !plano.hoje || mode === 'time') return plano;
  return { ...plano, hoje: `Hoje é leve: metade ${mode === 'sets' ? 'das séries' : 'dos blocos'}${plano.carga ? ` com ${numero(plano.carga)} kg` : ''}.` };
}

function planoNormal(caderno, exercicio) {
  const ultimo = ultimoRegistro(caderno, exercicio.id), cfg = configuracao(exercicio), cardio = cfg.mode === 'time';
  const primeira = tecnicaDe(exercicio).primeiraVez(cfg);
  if (!ultimo) return { carga: null, antes: `Primeira vez: ${primeira}.`, hoje: null };
  if ((ultimo.cfg?.mode === 'time') !== cardio) return { carga: null, antes: `Primeira vez desse jeito: ${primeira}.`, hoje: null };
  const quando = diaEMes(ultimo.ts);
  if (cardio) {
    const hoje = ultimo.verdict === 'up' ? 'Hoje: mantém a meta e tenta ir mais longe.' : `Hoje: tenta chegar nos ${cfg.goal} min.`;
    return { carga: null, antes: `Em ${quando}: ${resumoDoRegistro(ultimo)}.`, hoje };
  }
  const comCarga = ultimo.load != null ? ` com ${numero(ultimo.load)} kg` : '';
  if (ultimo.verdict === 'up') {
    const hoje = ultimo.next != null ? `Hoje: ${numero(ultimo.next)} kg.` : 'Hoje: tenta umas reps a mais.';
    return { carga: ultimo.next ?? ultimo.load, antes: `Em ${quando} você fechou tudo${comCarga}.`, hoje };
  }
  if (ultimo.verdict === 'down') {
    const hoje = ultimo.next != null ? `Hoje: uns ${numero(ultimo.next)} kg.` : 'Hoje: vai com calma.';
    return { carga: ultimo.next ?? ultimo.load, antes: `Em ${quando} ficou pesado${comCarga}.`, hoje };
  }
  return { carga: ultimo.load, ...repete(cfg, ultimo, quando, comCarga) };
}

/** Só para e prepara na primeira vez do exercício, para escolher a carga, e no cardio. */
export const precisaPreparar = (caderno, exercicio) => configuracao(exercicio).mode === 'time' || !planoDeHoje(caderno, exercicio).hoje;
