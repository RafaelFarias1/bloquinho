// As sete caras de quem está sem água, sem comida ou sem sono. Cada parte vem do que falta, e por isso elas se juntam. A de tudo em ordem é a de exibe.js.
import { html } from '../html.js';
import { PERNAS, TRONCO, membro, moldura, olho, piscando, traco } from './corpo.js';

const OLHOS = piscando(html`${olho(98)}${olho(142)}`);
const PIDAO = html`<g class="k-pede">${OLHOS}</g>`;
const SOBRANCELHAS = html`${traco('M84 132q10 -9 20 -5', 5)}${traco('M136 127q10 -4 20 5', 5)}`;
/** Um olho quase fechado, com a olheira embaixo. */
const pesado = (x, palpebra) => html`<path class="k-olheira" d="M${x - 15} 160q15 15 30 0q-3 17 -15 17t-15 -17z"/><circle class="k-luz" cx="${x}" cy="151" r="10"/><circle class="k-tinta" cx="${x + 1}" cy="153" r="7"/>
  <path class="k-pele" d="M${x - 14} 152V135H${x + 14}V152z"/>${traco(palpebra, 5)}`;
const OLHOS_PESADOS = html`<g class="k-pesca">${pesado(97, 'M85 153L109 147')}${pesado(143, 'M131 147L155 153')}</g><path class="k-fio" d="M118 78q-8 -12 -20 -10M122 77q0 -14 10 -20M126 78q10 -8 20 -4"/>`;

const LINGUA_PARA_FORA = html`${traco('M102 180h36')}<g class="k-ofega"><path class="k-lingua" d="M111 180h20v12a10 10 0 0 1 -20 0z"/></g>`;
const BABANDO = html`<path class="k-tinta" d="M106 176q14 -9 28 0q-2 17 -14 17t-14 -17z"/><g class="k-baba"><path class="k-gota" d="M130 184q7 0 6 14q-6 6 -9 0q0 -10 3 -14z"/></g>`;
const BOCA_MOLE = traco('M104 186q8 -9 16 -2t16 -3');

const BRACOS_CAIDOS = html`${membro('M54 178q-20 20 -14 50')}${membro('M186 178q20 20 14 50')}`;
const MAOS_NA_BARRIGA = html`${membro('M54 176Q48 210 88 208')}${membro('M186 176Q192 210 152 208')}<g class="k-ronca"><path class="k-fio" d="M104 204l7 -8l7 9l7 -9l7 8"/></g>`;
const SUOR = html`<g class="k-suor"><path class="k-gota" d="M66 108q-9 13 0 17q9 -4 0 -17z"/></g>`;

/** Com o que ele sonha. Cada desenho é em volta do meio do balão, em x e y. */
const GOTA = (x) => html`<path class="k-gota" d="M${x} 34q-18 26 0 34q18 -8 0 -34z"/>`;
const COXA = (x) => html`<path class="k-osso" d="M${x - 3} 57L${x - 13} 67"/><circle class="k-luz" cx="${x - 13}" cy="70" r="4.5"/><circle class="k-luz" cx="${x - 16}" cy="66" r="4.5"/><ellipse class="k-coxa" cx="${x + 5}" cy="49" rx="14" ry="11" transform="rotate(-45 ${x + 5} 49)"/>`;
const LUA = (x, y) => html`<path class="k-anilha" d="M${x + 3} ${y - 17}a17 17 0 1 0 14 24a14 14 0 0 1 -14 -24z"/>`;
/** Um balão de cada lado e, no terceiro, embaixo do primeiro: { x, y, bolinhas } com as bolinhas que ligam ele à cabeça. */
const LUGARES = [
  { x: 228, y: 54, bolinhas: html`<circle cx="207" cy="95" r="7"/><circle cx="199" cy="111" r="4"/>` },
  { x: 12, y: 54, bolinhas: html`<circle cx="33" cy="95" r="7"/><circle cx="41" cy="111" r="4"/>` },
  { x: 246, y: 134, bolinhas: html`<circle cx="214" cy="140" r="5"/>` },
];
const sonho = (desenho, i) => {
  const { x, y, bolinhas } = LUGARES[i];
  return html`<g class="k-pensa"><circle cx="${x}" cy="${y}" r="31"/>${bolinhas}${desenho(x, y)}</g>`;
};

function boca({ sede, fome }) {
  if (sede) return LINGUA_PARA_FORA;
  return fome ? BABANDO : BOCA_MOLE;
}

function cara(nome, { sede = false, fome = false, sono = false }) {
  const sonhos = [sede && GOTA, fome && COXA, sono && LUA].filter(Boolean), olhos = html`${fome ? PIDAO : OLHOS}${SOBRANCELHAS}`;
  return moldura(`mal kilo--${nome}`, html`${PERNAS}<g class="k-corpo">${TRONCO}${sono ? OLHOS_PESADOS : olhos}${boca({ sede, fome })}${fome ? MAOS_NA_BARRIGA : BRACOS_CAIDOS}${sede ? SUOR : ''}</g>${sonhos.map(sonho)}`);
}

/** Pelo que falta: veja falta, em nucleo/cara.js. */
export const CARAS = {
  sede: cara('com-sede', { sede: true }),
  fome: cara('com-fome', { fome: true }),
  sono: cara('acabado', { sono: true }),
  'sede-e-fome': cara('sede-e-fome', { sede: true, fome: true }),
  'sede-e-sono': cara('sede-e-sono', { sede: true, sono: true }),
  'fome-e-sono': cara('fome-e-sono', { fome: true, sono: true }),
  'sede-e-fome-e-sono': cara('no-limite', { sede: true, fome: true, sono: true }),
};
