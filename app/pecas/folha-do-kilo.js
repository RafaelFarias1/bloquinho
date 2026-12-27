// A folha que sobe de baixo, com o Kilo espiando por trás. Tocar fora dela fecha.
import { html } from './html.js';

/** cheia cobre a tela inteira por trás. kilo é uma pose que espia. */
export const folhaDoKilo = ({ titulo, fecha, kilo, conteudo, cheia = false }) => html`<div class="fundo-da-folha${cheia ? ' fundo-da-folha--cheio' : ''}" data-a="${fecha}">
    ${kilo}
    <div class="folha" role="dialog" aria-modal="true" aria-labelledby="folha-titulo" data-a="nada"><h2 id="folha-titulo">${titulo}</h2>${conteudo}</div>
  </div>`;
