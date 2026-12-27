// O miolo da tela em cada fase: pronta, na série, no descanso e no cronômetro do cardio.
import { relogio } from '../../nucleo/datas.js';
import { numero, numeroNoCampo } from '../../nucleo/numeros.js';
import { planoDeHoje } from '../../nucleo/plano.js';
import { resumoDaTecnica, tecnicaDe, textoDasReps, unidadeDe } from '../../nucleo/tecnicas.js';
import { contador } from '../../pecas/contador.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { anel } from './anel.js';

/** Os botões de mudar a carga em volta do número. */
const linhaDaCarga = (meio) => html`<div class="load-row">
        <button class="key" data-a="muda-carga" data-d="-2.5" aria-label="menos 2,5 kg">−2,5</button>
        <button class="key" data-a="muda-carga" data-d="-1" aria-label="menos 1 kg">−1</button>
        ${meio}
        <button class="key" data-a="muda-carga" data-d="1" aria-label="mais 1 kg">+1</button>
        <button class="key" data-a="muda-carga" data-d="2.5" aria-label="mais 2,5 kg">+2,5</button>
      </div>`;

const TEXTOS_DE_PRONTA = {
  time: { comeca: 'Começar o cronômetro', dica: 'O app marca o tempo e avisa quando bater a meta.' },
  sets: { comeca: 'Começar a 1ª série', dica: 'Toca no post-it no fim de cada série. O app conta o descanso.' },
};
const DE_BLOCOS = { comeca: 'Começar a série', dica: 'Deixa o celular de pé na sua frente e toca no post-it a cada bloco.' };

const cargaDeHoje = (carga) => html`<div>
      <label class="t-label" for="loadIn">Carga de hoje</label>
      ${linhaDaCarga(html`<div class="load-in"><input id="loadIn" data-in="carga" inputmode="decimal" autocomplete="off" value="${numeroNoCampo(carga)}" placeholder="0"><span>kg</span></div>`)}
    </div>`;

export function pronta({ caderno, serie, exercicio, cfg }) {
  const { antes, hoje } = planoDeHoje(caderno, exercicio), { comeca, dica } = TEXTOS_DE_PRONTA[cfg.mode] || DE_BLOCOS;
  return html`<details class="rule"><summary>${resumoDaTecnica(cfg)}</summary><p>${tecnicaDe(exercicio).regra(cfg)}</p></details>
    <div class="card card--flat plan"><span class="t-label">Plano de hoje</span><p>${antes}${hoje ? html` <b>${hoje}</b>` : ''}</p></div>
    ${cfg.mode === 'time' ? '' : cargaDeHoje(serie.load)}
    <div class="spacer"></div>
    <button class="btn btn--go btn--wide btn--xl" data-a="comeca-serie">${ICONE.comeca}<span>${comeca}</span></button>
    <p class="t-note hint">${dica}</p>
    <p class="quick"><button class="link" data-a="so-anotar">já fiz, só quero anotar</button></p>`;
}

const postIt = (acao, nome, texto, classe) => html`<button class="postit${classe}" data-a="${acao}" aria-label="${nome}">
      <span class="postit-big">${texto}</span>
      <span class="postit-small">toca aqui</span>
    </button>`;

const desfaz = (unidade, quantos, classe) => html`<button class="${classe}" data-a="desfaz">desfazer ${unidade.um} ${quantos}</button>`;

export function naSerie({ serie, cfg }) {
  const i = serie.reps.length, ehUltima = i === cfg.blocks - 1, unidade = unidadeDe(cfg), porSerie = cfg.mode === 'sets';
  const noMaximo = ehUltima && cfg.lastMax;
  let alvo = `${textoDasReps(cfg)} reps${porSerie && serie.load != null ? ` · ${numero(serie.load)} kg` : ''}`;
  if (cfg.mode === 'count') alvo = 'até a falha';
  else if (noMaximo) alvo = html`<span class="hl" style="--c:var(--stamp)">último: máximo de reps!</span>`;
  const outros = [];
  if (cfg.mode === 'fixed' && !noMaximo) outros.push(html`<button class="btn btn--warn" data-a="falhei">Falhei antes de ${cfg.reps}</button>`);
  if (cfg.mode !== 'fixed' && i > 0) outros.push(html`<button class="btn btn--ghost" data-a="encerra-serie">Encerrar aqui</button>`);
  if (i > 0) outros.push(desfaz(unidade, i, 'link'));
  const texto = ehUltima ? 'Terminei!' : porSerie ? 'Terminei a série' : 'Terminei o bloco';
  return html`<div class="cue"><span class="cue-k">${unidade.um}</span><b>${i + 1}</b><span class="cue-of">/${cfg.blocks}</span></div>
    <p class="cue-sub">${alvo}</p>
    ${postIt('terminou', `Terminei ${porSerie ? 'a série' : 'o bloco'} ${i + 1}`, texto, serie.slap ? ' postit--in' : '')}
    ${outros.length ? html`<div class="row2">${outros}</div>` : ''}`;
}

export function cronometro({ serie, cfg, agora }) {
  const ms = agora - serie.phaseAt, parte = Math.min(1, ms / (cfg.goal * 60000));
  return html`<div class="timer timer--up${serie.goalHit ? ' met' : ''}" id="timer" role="timer" aria-label="tempo">
      ${anel({ emCima: 'tempo', embaixo: `meta ${cfg.goal} min`, parte })}
      <b id="count">${relogio(ms)}</b>
    </div>
    <p class="rest-sub">meta: ${cfg.goal} min</p>
    ${postIt('terminou-tempo', 'Terminei', 'Terminei!', ` postit--short${serie.slap ? ' postit--in' : ''}`)}`;
}

export function descanso({ serie, cfg, agora }) {
  const ms = Math.max(0, serie.restEnd - agora), segundos = Math.ceil(ms / 1000), feitas = serie.reps.length;
  const unidade = unidadeDe(cfg), porSerie = cfg.mode === 'sets', proxima = `${unidade.um} ${feitas + 1}`;
  const vemAUltima = feitas === cfg.blocks - 1 && (cfg.lastMax || cfg.mode !== 'fixed');
  return html`<div class="timer${segundos <= 3 ? ' hot' : ''}" id="timer" role="timer" aria-label="descanso">
      ${anel({ emCima: 'descanso', embaixo: `${proxima} de ${cfg.blocks}`, parte: ms / serie.restMs })}
      <b id="count">${segundos}</b>
    </div>
    <p class="rest-sub">descansa… <span class="t-muted">${unidade.proximo}: ${proxima}${vemAUltima ? `, ${unidade.ultimo}` : ''}</span></p>
    ${cfg.mode === 'fixed' ? '' : html`<div class="repadj"><span>Quantas reps saíram ${porSerie ? 'na série' : 'no bloco'} ${feitas}?</span>${contadorDeReps(serie, feitas - 1)}</div>`}
    ${porSerie ? html`<div class="nextload"><span class="t-label">Carga da ${feitas + 1}ª série</span>
      ${linhaDaCarga(html`<output class="load-out">${numero(serie.load ?? 0)}<span>kg</span></output>`)}</div>` : ''}
    <div class="spacer"></div>
    <div class="row2">${desfaz(unidade, feitas, 'btn btn--ghost')}<button class="btn" data-a="ja-vou">${ICONE.comeca}<span>já vou</span></button></div>`;
}

export const contadorDeReps = (serie, i) =>
  contador({ acao: 'muda-rep', i, valor: serie.reps[i], menos: `menos uma rep na ${i + 1}ª`, mais: `mais uma rep na ${i + 1}ª` });
