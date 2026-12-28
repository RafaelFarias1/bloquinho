// O veredito em palavras, no fim do exercício. titulo é o que o Kilo diz no balão, e texto é o porquê.
import { numero } from './numeros.js';
import { lista } from './palavras.js';
import { blocoDoMeio } from './tecnicas.js';

const SOBROU = ' Sobrou gás, dá pra subir mais.';
/** O que o Kilo diz quando fecha tudo. Sem peso anotado, não tem o que subir. */
const fechou = (feito, ev) => (!ev.next ? feito : `${feito} Vai subir${ev.big ? ' mais' : ''}.`);
const mantem = (ev) => (ev.next ? 'Boa! Repete o peso.' : 'Boa! Na próxima, tenta mais.');
const PESOU = 'Pesou hoje. Acontece!';
const proximo = (ev) => (ev.next != null ? ` Próximo treino: ${numero(ev.next)} kg.` : '');
const proximoMenor = (ev) => (ev.next != null ? ` Próximo treino: uns ${numero(ev.next)} kg.` : '');

function doTempo(cfg, ev, km) {
  const distancia = km ? ` · ${numero(km)} km` : '';
  if (ev.verdict === 'up') return { titulo: 'Meta batida!', texto: `${numero(ev.total)} min${distancia}. Bateu os ${cfg.goal} min.` };
  return { titulo: 'Boa! Na próxima, vai até a meta.', texto: `${numero(ev.total)} de ${cfg.goal} min${distancia}. No próximo, tenta chegar na meta.` };
}

function dasSeries(cfg, ev, reps) {
  const faixa = cfg.repsMin;
  if (ev.verdict === 'up') {
    const feito = faixa ? `Chegou nas ${cfg.reps} reps em todas as séries.` : `Fechou ${cfg.blocks} × ${cfg.reps}.`;
    return { titulo: fechou('Fechou todas!', ev), texto: `${feito}${ev.big ? SOBROU : ''}${proximo(ev)}` };
  }
  if (ev.verdict === 'down') {
    const longe = faixa ? `abaixo da faixa de ${faixa} a ${cfg.reps}` : `longe das ${cfg.reps} por série`;
    return { titulo: PESOU, texto: `Fez ${lista(reps)} reps, ${longe}.${proximoMenor(ev)}` };
  }
  const alvo = faixa ? `chegar nas ${cfg.reps} em todas as séries` : `fechar ${cfg.blocks} × ${cfg.reps}`;
  return { titulo: mantem(ev), texto: `Fez ${lista(reps)} reps${faixa ? ', dentro da faixa' : ''}. Mesma carga no próximo treino, tenta ${alvo}.` };
}

function daSoma(cfg, ev) {
  if (ev.verdict === 'up') return { titulo: fechou('Bateu a meta!', ev), texto: `Somou ${ev.total} reps e bateu a meta de ${cfg.goal}.${proximo(ev)}` };
  return { titulo: mantem(ev), texto: `Somou ${ev.total} de ${cfg.goal} reps. Mesma carga no próximo treino, tenta somar mais.` };
}

function dosBlocos(cfg, ev, reps) {
  const meio = blocoDoMeio(cfg), falhou = ev.failBlock;
  if (ev.verdict === 'up') {
    const ultimo = cfg.lastMax ? ` e fez ${reps.at(-1)} reps no último` : '';
    return { titulo: fechou('Fechou tudo!', ev), texto: `Fechou os ${cfg.blocks} blocos${ultimo}.${ev.big ? SOBROU : ''}${proximo(ev)}` };
  }
  if (ev.verdict === 'down') {
    return { titulo: PESOU, texto: `Falhou já no ${falhou}º bloco. O alvo é falhar entre o ${meio}º e o ${meio + 1}º.${proximoMenor(ev)}` };
  }
  let zona = '';
  if (falhou === meio || falhou === meio + 1) zona = ' Tá na zona certa.';
  else if (falhou > meio + 1) zona = ' Tá quase fechando tudo.';
  const alvo = falhou < cfg.blocks ? `passar do ${falhou}º bloco` : `fechar o ${cfg.blocks}º bloco`;
  return { titulo: mantem(ev), texto: `Falhou no ${falhou}º bloco.${zona} Mesma carga no próximo treino, tenta ${alvo}.` };
}

const LEVE = { titulo: 'Boa! Hoje é leve mesmo.', texto: 'Treino leve não muda o peso.' };

export function explicaVeredito(cfg, ev, reps, km) {
  if (cfg.mode === 'time') return doTempo(cfg, ev, km);
  if (cfg.leve) return LEVE;
  if (cfg.mode === 'sets') return dasSeries(cfg, ev, reps);
  return cfg.mode === 'count' ? daSoma(cfg, ev) : dosBlocos(cfg, ev, reps);
}
