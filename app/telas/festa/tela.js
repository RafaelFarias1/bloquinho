// A pessoa bateu a meta da semana: o fogo cresceu, ou continua aceso.
import { CRESCE_COM, fogoDe, tamanhoDoFogo } from '../../nucleo/fogo.js';
import { balao } from '../../pecas/balao.js';
import { botaoGrande } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { forja } from '../../pecas/kilo/forja.js';

// x, y, largura, altura, cor, quanto demora e quando começa
const PAPEIS = [
  [38, 150, 11, 16, 'botao', 3.1, 0], [92, 110, 9, 14, 'outra', 2.7, -0.8], [150, 140, 10, 15, 'papel-rosa', 3.4, -1.6],
  [214, 100, 11, 16, 'feito', 2.9, -0.4], [276, 130, 9, 14, 'botao', 3.2, -2.1], [334, 150, 11, 16, 'papel-lilas', 2.8, -1.2],
];
const CONFETE = html`<div class="papeis" aria-hidden="true">${PAPEIS.map(([x, y, largura, altura, cor, dura, comeca]) => html`<i style="left:${x}px;top:${y}px;width:${largura}px;height:${altura}px;background:var(--${cor});animation-duration:${dura}s;animation-delay:${comeca}s"></i>`)}</div>`;

export function desenha({ caderno, agora }) {
  const { semanas } = fogoDe(caderno, agora);
  return html`<section class="tela tela--festa">
    ${CONFETE}${balao('Mais uma anilha pronta!')}${forja(tamanhoDoFogo(semanas))}
    <h1 class="entra"><b>${semanas}</b> ${semanas === 1 ? 'semana seguida' : 'semanas seguidas'}</h1>
    <p class="entra">${CRESCE_COM.includes(semanas) ? 'Seu fogo cresceu!' : 'Seu fogo continua aceso!'}</p>
    <div class="empurra entra">${botaoGrande('volta-para-hoje', 'Continuar', { dados: html` data-volta` })}</div>
  </section>`;
}
