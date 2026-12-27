// O descanso entre as séries: o relógio, as reps que saíram e a carga da próxima.
import { relogio } from '../../nucleo/datas.js';
import { numero } from '../../nucleo/numeros.js';
import { minimoDeReps, unidadeDe } from '../../nucleo/tecnicas.js';
import { botaoGrande } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { anel } from './anel.js';
import { repsDaSerie } from './reps.js';

/** Nos segundos finais o anel fica amarelo. */
export const ACABANDO = 10;
/** O relógio arredonda para cima, para só chegar em zero na hora de voltar. */
export const tempoQueFalta = (ms) => relogio(Math.ceil(Math.max(0, ms) / 1000) * 1000);

export function descanso({ serie, cfg, agora }) {
  const ms = Math.max(0, serie.restEnd - agora), feitas = serie.reps.length, { um } = unidadeDe(cfg), depois = `Depois: ${um} ${feitas + 1}`;
  const peso = serie.load ? `${numero(serie.load)} kg` : 'sem peso', saiuTudo = cfg.mode === 'count' || serie.reps.at(-1) >= minimoDeReps(cfg);
  return html`${anel({ parte: ms / serie.restMs, tempo: tempoQueFalta(ms), nome: 'descanso', classe: ms <= ACABANDO * 1000 ? ' is-acabando' : '' })}
    ${cfg.mode === 'fixed' ? html`<p class="pergunta entra">Boa! Respira.</p>` : html`<p class="pergunta entra">${saiuTudo ? 'Boa! ' : ''}Quantas reps saíram?</p>${repsDaSerie(serie, feitas - 1)}`}
    ${cfg.mode === 'sets' ? html`<button class="cartao linha depois entra" data-a="abre-carga"><span>${depois}</span><b>${peso}</b></button>` : html`<p class="cartao linha depois entra"><span>${depois}</span><b>${peso}</b></p>`}
    <div class="empurra entra">${botaoGrande('ja-vou', 'Já vou', { classe: ' botao--alto' })}</div>`;
}
