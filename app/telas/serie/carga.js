// Escolher a carga: o número que se escreve e os botões de pôr e tirar.
import { numeroNoCampo } from '../../nucleo/numeros.js';
import { html } from '../../pecas/html.js';

const PASSOS = [[-2.5, '−2,5', 'menos 2,5 kg'], [-1, '−1', 'menos 1 kg'], [1, '+1', 'mais 1 kg'], [2.5, '+2,5', 'mais 2,5 kg']];

/** Sem i, muda a carga da vez. Com i, corrige a de uma série já feita. */
export function escolheCarga({ carga, nome, i = null }) {
  const qual = i == null ? '' : html` data-i="${i}"`;
  return html`<div class="escolhe-carga">
      <label><input id="carga" data-in="${i == null ? 'carga' : 'carga-da-serie'}"${qual} inputmode="decimal" autocomplete="off" value="${numeroNoCampo(carga)}" placeholder="0" aria-label="${nome}"><span>kg</span></label>
      <div>${PASSOS.map(([d, texto, aria]) => html`<button class="passo" data-a="muda-carga"${qual} data-d="${d}" aria-label="${aria}">${texto}</button>`)}</div>
    </div>`;
}
