// O Kilo na forja: bate o martelo na anilha, e a chama cresce com as semanas. Com o fogo apagado, o martelo fica no chão e só sobe fumaça.
import { CAMADAS } from '../chama.js';
import { html } from '../html.js';
import { BRACO_PARADO, PERNAS, TRONCO, olho, piscando, traco } from './corpo.js';

/** O nome e a escala da chama de cada tamanho, de 1 a 6. */
const TAMANHOS = [['Faísca', 0.34], ['Brasa', 0.46], ['Fogo alto', 0.58], ['Fornalha', 0.7], ['Fogo azul', 0.8], ['Fogo roxo', 0.88]];
/** Para onde cada faísca voa. */
const FAISCAS = [[-34, -22], [-20, -38], [2, -44], [24, -36], [38, -18]];
const PEDRA = html`<path class="k-pedra-escura" d="M156 214h92l-8 34h-76z"/><path class="k-pedra" d="M150 204h104q5 0 5 6t-5 6h-104q-5 0 -5 -6t5 -6z"/>`;
const BIGORNA = html`<path class="k-bigorna" d="M108 198h62q12 0 16 -6q0 20 -26 22v12q0 8 14 10v12h-52v-12q14 -2 14 -10v-12q-22 0 -28 -16z"/><path class="k-bigorna-pe" d="M122 236h52v12h-52z"/>`;
const OLHOS = piscando(html`${olho(100)}${olho(144)}`);
const ANIMADO = html`${traco('M84 130l20 7', 5)}${traco('M156 130l-20 7', 5)}<path class="k-tinta" d="M104 170h34q-1 16 -17 16t-17 -16z"/>`;
const DESANIMADO = html`${traco('M110 178q12 -8 24 0')}${traco('M84 128q10 -8 20 -2', 5)}${traco('M134 126q10 -6 20 2', 5)}`;

const anilha = (borda, cima, furo) => html`<ellipse class="${borda}" cx="143" cy="195" rx="25" ry="7.500"/><ellipse class="${cima}" cx="143" cy="190" rx="25" ry="7.500"/><ellipse class="${furo}" cx="143" cy="190" rx="8" ry="2.600"/>`;
const kiloNaForja = (rosto) => html`<g transform="translate(-34 64) scale(.74)">${PERNAS}<g class="k-corpo">${TRONCO}${OLHOS}${rosto}${BRACO_PARADO}</g></g>`;
const moldura = (tamanho, nome, dentro) => html`<svg class="kilo kilo--forja fogo-${tamanho}" viewBox="-30 10 300 250" role="img" aria-label="Kilo na forja: ${nome}">${dentro}</svg>`;

/** O brilho atrás, a chama que dança e as fagulhas que sobem dela. */
function fogo(escala) {
  const conta = (n) => +n.toFixed(2), sobem = [-30, 30, 4].map((x) => html`<g class="k-fagulha"><circle class="c-meio" cx="${conta(202 + x * escala)}" cy="${conta(210 - 150 * escala)}" r="3.4"/></g>`);
  return html`<circle class="k-halo c-meio" cx="202" cy="${conta(208 - 92 * escala)}" r="${conta(112 * escala)}"/>
    <g transform="translate(202 210) scale(${escala})">${CAMADAS.map((camada) => html`<g class="k-chama">${camada}</g>`)}</g>${sobem}`;
}

const MARTELO = html`<g class="k-martelo"><path class="k-membro k-mao" d="M104 191L122 180"/><path class="k-cabo" d="M118 182H146"/><rect class="k-aco" x="133" y="164" width="24" height="24" rx="6"/></g>`;
const VOAM = FAISCAS.map(([x, y], i) => html`<g style="--x:${x}px;--y:${y}px"><g class="k-faisca"><circle class="${i % 2 ? 'c-dentro' : 'c-meio'}" cx="143" cy="184" r="3.2"/></g></g>`);

/** tamanho vai de 1 a 6. */
export function forja(tamanho) {
  const [nome, escala] = TAMANHOS[tamanho - 1];
  return moldura(tamanho, nome, html`${fogo(escala)}${PEDRA}${kiloNaForja(ANIMADO)}${BIGORNA}<g class="k-quente">${anilha('k-punho', 'c-brasa', 'c-fora')}</g>${MARTELO}${VOAM}`);
}

const FUMACA = [[202, 11], [195, 8], [208, 9]].map(([x, raio]) => html`<g class="k-fumaca"><circle class="k-claro" cx="${x}" cy="190" r="${raio}" opacity=".5"/></g>`);
const MARTELO_NO_CHAO = html`<path class="k-membro k-mao" d="M104 191Q114 200 112 214"/><path class="k-cabo" d="M112 212L98 246"/><rect class="k-aco" x="84" y="236" width="26" height="16" rx="5"/>`;

export const FORJA_APAGADA = moldura(0, 'Apagado', html`${FUMACA}${PEDRA}${kiloNaForja(DESANIMADO)}${BIGORNA}${anilha('k-bigorna-pe', 'c-brasa', 'k-bigorna-pe')}${MARTELO_NO_CHAO}`);
