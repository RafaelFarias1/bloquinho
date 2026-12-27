// Os quadrinhos das séries, como as doses da caderneta de vacina.
import { numero } from '../../nucleo/numeros.js';
import { minimoDeReps, unidadeDe } from '../../nucleo/tecnicas.js';
import { carimbo } from '../../pecas/carimbo.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { risquinhos } from '../../pecas/risquinhos.js';
import { torto } from '../../pecas/sorteio.js';

const comCarga = (reps, kg) => html`<span class="cell-v">${reps}${kg != null ? html`<small>×${numero(kg)}</small>` : ''}</span>`;

/** O que ainda falta fazer: a meta em cinza ou os risquinhos tracejados. */
function meta(cfg, i) {
  if (cfg.mode === 'sets') return html`<span class="cell-v cell-v--ghost">${cfg.repsMin ? `${cfg.repsMin}–${cfg.reps}` : cfg.reps}</span>`;
  return cfg.mode === 'fixed' ? risquinhos(0, cfg.reps, i + 1) : '';
}

function feito(cfg, serie, i, agora) {
  const reps = serie.reps[i], falhou = cfg.mode !== 'count' && reps < minimoDeReps(cfg), novo = i === serie.animIdx;
  const contagem = cfg.mode === 'sets' ? comCarga(reps, serie.loads?.[i]) : risquinhos(reps, falhou ? cfg.reps - reps : 0, i + 1, novo);
  return { classe: falhou ? 'is-fail' : 'is-done', dentro: html`${contagem}${carimbo(agora, `${serie.eid}:${i}:s`, agora, novo ? ' is-new' : '')}` };
}

function situacao(cfg, serie, i, agora) {
  const daVez = i === serie.reps.length;
  if (serie.reps[i] != null) return feito(cfg, serie, i, agora);
  if (daVez && serie.phase === 'work') return { classe: 'is-cur', dentro: cfg.mode === 'count' ? html`<span class="q">?</span>` : meta(cfg, i), circulo: true };
  return { classe: daVez && serie.phase === 'rest' ? 'is-todo is-next' : 'is-todo', dentro: serie.phase === 'ready' ? meta(cfg, i) : '' };
}

export function quadrinhos(cfg, serie, agora) {
  const quantos = cfg.blocks, unidade = unidadeDe(cfg);
  const lista = Array.from({ length: quantos }, (_, i) => {
    const { classe, dentro, circulo } = situacao(cfg, serie, i, agora);
    const maximo = i === quantos - 1 && cfg.lastMax ? html`<span class="maxb">máx</span>` : '';
    return html`<div class="cell hand ${classe}" style="${torto(`${serie.eid}:${i}`, 0.7)}"><span class="cell-n">${unidade.letra}${i + 1}</span>${dentro}${maximo}${circulo ? ICONE.circulo : ''}</div>`;
  });
  return html`<div class="blocks" style="--n:${quantos}" aria-label="${serie.reps.length} de ${quantos} ${unidade.varios} feit${cfg.mode === 'sets' ? 'as' : 'os'}">${lista}</div>`;
}
