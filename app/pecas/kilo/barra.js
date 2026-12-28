// O Kilo ergue a barra da meta: uma anilha por semana batida, e as que faltam ficam apagadas. Com a barra cheia, ele sorri.
import { html } from '../html.js';
import { FELIZ, PERNAS, TRONCO, membro, olho, piscando, traco } from './corpo.js';

const CORES = ['botao', 'outra', 'anilha-coral', 'feito', 'papel-lilas'];
/** Do ombro do Kilo até a ponta da barra. Com muitas anilhas, elas ficam mais finas para caber. */
const ESPACO = 80.6, PASSO = 10, VAO = 1.2, ALTURA = 92, DIMINUI = 25;
const ESFORCO = html`${piscando(html`${olho(98)}${olho(142)}`)}${traco('M106 176h28')}${traco('M86 132l20 6', 5)}${traco('M154 132l-20 6', 5)}`;
const conta = (n) => +n.toFixed(2);

/** As anilhas entram do meio para as pontas, uma de cada lado por vez. */
function anilha(i, { anilhas, semanas }) {
  const porLado = Math.ceil(semanas / 2), lugar = Math.floor(i / 2), passo = Math.min(PASSO, ESPACO / porLado), largura = passo - VAO;
  const altura = ALTURA - lugar * Math.min(5, DIMINUI / (porLado - 1)), x = i % 2 ? 228.6 + lugar * passo : 11.4 - lugar * passo - largura;
  const cor = i < anilhas ? html` style="fill:var(--${CORES[lugar % CORES.length]})"` : html` class="k-falta"`;
  return html`<rect x="${conta(x)}" y="${conta(81 - altura / 2)}" width="${conta(largura)}" height="${conta(altura)}" rx="4"${cor}/>`;
}

/** semanas é quantas anilhas cabem na barra, e anilhas quantas já entraram. */
export function barra({ anilhas, semanas }) {
  return html`<svg class="kilo kilo--barra" viewBox="-75 25 390 235" role="img" aria-label="Kilo com a barra da meta: ${anilhas} de ${semanas} anilhas">
    <g class="k-corpo">${PERNAS}${TRONCO}${anilhas >= semanas ? FELIZ : ESFORCO}</g>
    <g class="k-bracos">${membro('M52 168L20 158L24 84')}${membro('M188 168L220 158L216 84')}</g>
    <g class="k-barra"><rect class="k-ferro" x="-72" y="76" width="384" height="10" rx="5"/>${Array.from({ length: semanas }, (_, i) => anilha(i, { anilhas, semanas }))}</g></svg>`;
}
