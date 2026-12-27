// Falhou antes da hora: quantas reps saíram?
import { balao } from '../../pecas/balao.js';
import { botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { EMBALA_ESPIANDO } from '../../pecas/kilo/embala.js';

export const falhou = ({ cfg }) => html`${balao('Sem problema. Acontece!')}${EMBALA_ESPIANDO}
    <div class="folha folha--da-tela"><h1>Quantas reps saíram?</h1>
      <div class="opcoes">${Array.from({ length: cfg.reps }, (_, reps) => html`<button data-a="falhei-com" data-v="${reps}" aria-label="${reps} reps">${reps}</button>`)}</div>
      ${botaoLiso('fecha-pergunta', 'Voltar, ainda não falhei')}
    </div>`;
