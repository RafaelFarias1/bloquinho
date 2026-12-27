// A folha que sobe de baixo, com o Kilo espiando por trás. Tocar fora dela fecha.
import { botaoLiso } from './botoes.js';
import { html } from './html.js';
import { ICONE } from './icones.js';

/** cheia cobre a tela inteira por trás. volta põe o botão Voltar no alto. kilo é uma pose que espia. */
export const folhaDoKilo = ({ titulo, fecha, kilo, conteudo, cheia = false, volta = false }) => html`<div class="fundo-da-folha${cheia ? ' fundo-da-folha--cheio' : ''}${volta ? ' fundo-da-folha--volta' : ''}" data-a="${fecha}">
    ${volta ? botaoLiso(fecha, html`${ICONE.volta}Voltar`, { classe: ' liso--topo' }) : ''}${kilo}
    <div class="folha" role="dialog" aria-modal="true" aria-labelledby="folha-titulo" data-a="nada"><h2 id="folha-titulo">${titulo}</h2>${conteudo}</div>
  </div>`;
