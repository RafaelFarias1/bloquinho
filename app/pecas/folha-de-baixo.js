// A folha solta que sobe de baixo. Tocar fora dela fecha. Tocar nela não faz nada.
import { html } from './html.js';

export const folhaDeBaixo = ({ titulo, fecha, conteudo, parada = false }) => html`<div class="backdrop" data-a="${fecha}">
    <div class="card bsheet${parada ? ' bsheet--still' : ''}" role="dialog" aria-modal="true" aria-labelledby="${titulo}" data-a="nada">
      ${conteudo}
    </div>
  </div>`;
