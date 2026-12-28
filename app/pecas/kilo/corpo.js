// As partes do Kilo que mais de uma pose usa. As cores e os movimentos de cada parte estão em kilo.css.
import { html } from '../html.js';

export const PERNAS = html`<path class="k-membro" d="M96 222v26h-12"/><path class="k-membro" d="M144 222v26h12"/>`;

/** A alça balança um pouco atrasada, no compasso da pose. */
export const ASA = html`<g class="k-alca"><path class="k-asa" d="M78 92Q70 26 120 26T162 92"/></g>`;
export const CORPO = 'M120 76C66 76 44 118 44 156C44 202 74 232 120 232S196 202 196 156C196 118 174 76 120 76Z';
export const TRONCO = html`${ASA}<path class="k-pele" d="${CORPO}"/>
  <circle class="k-bochecha" cx="76" cy="172" r="11"/><circle class="k-bochecha" cx="164" cy="172" r="11"/>`;

export const olho = (x, y = 150) => html`<circle class="k-tinta" cx="${x}" cy="${y}" r="9"/><circle class="k-luz" cx="${x + 3}" cy="${y - 3}" r="3"/>`;
export const piscando = (olhos) => html`<g class="k-pisca">${olhos}</g>`;
export const OLHOS_QUE_ANDAM = piscando(html`<g class="k-olha">${olho(98)}${olho(142)}</g>`);

/** Um traço do rosto: boca, sobrancelha ou olho fechado. */
export const traco = (d, largura = 6) => html`<path class="k-traco" d="${d}" stroke-width="${largura}"/>`;
export const OLHOS_FECHADOS = html`${traco('M88 150q10 9 20 0', 5)}${traco('M132 150q10 9 20 0', 5)}`;
export const SORRISO = traco('M102 172q18 20 36 0');
/** Olhos de riso e a boca aberta. */
export const FELIZ = html`${traco('M87 154q11 -16 22 0')}${traco('M131 154q11 -16 22 0')}<path class="k-tinta" d="M98 168h44q-2 26 -22 26t-22 -26z"/><path class="k-lingua" d="M108 187q12 -9 24 0q-5 7 -12 7t-12 -7z"/>`;

export const membro = (d) => html`<path class="k-membro" d="${d}"/>`;
export const BRACO_PARADO = membro('M52 172q-24 8 -28 30');
/** O braço com o polegar para cima. */
export const BRACO_COM_POLEGAR = html`${membro('M188 170q18 2 26 -14')}<circle class="k-punho" cx="217" cy="146" r="15"/><path class="k-membro k-dedo" d="M213 140V116"/>`;
export const BRACOS_NA_CINTURA = html`${membro('M54 176q-14 26 16 34')}${membro('M186 176q14 26 -16 34')}`;

/** entra: cai de cima, espia por trás da folha de baixo ou fica, já no lugar. */
export const moldura = (pose, dentro, { entra = 'cai', fora = '' } = {}) => html`<svg class="kilo kilo--${pose}" viewBox="-30 10 300 250" role="img" aria-label="Kilo">${fora}<g class="k-${entra}">${dentro}</g></svg>`;
