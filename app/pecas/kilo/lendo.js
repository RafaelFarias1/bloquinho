// De óculos, lê o livro: a tela de pôr ou colar os alimentos, a leitura e o hábito de ler.
import { html } from '../html.js';
import { PERNAS, TRONCO, membro, moldura, olho, traco } from './corpo.js';

const OCULOS = html`<g class="k-lentes"><circle cx="98" cy="146" r="17"/><circle cx="142" cy="146" r="17"/></g>${traco('M115 144q5 -4 10 0', 5)}`;
const LINHAS = ['M60 202q22 -6 46 4', 'M60 214q22 -6 46 4', 'M134 206q24 -10 46 -4', 'M134 218q24 -10 46 -4'];
const LIVRO = html`<path class="k-capa" d="M40 196Q80 182 120 198Q160 182 200 196V246Q160 234 120 248Q80 234 40 246z"/><path class="k-luz" d="M48 192Q86 180 120 196V240Q86 226 48 238z"/><path class="k-luz" d="M192 192Q154 180 120 196V240Q154 226 192 238z"/>
  ${LINHAS.map((d) => html`<path class="k-linha" d="${d}"/>`)}<g class="k-folheia"><path class="k-pagina" d="M120 196Q154 180 190 192V238Q154 226 120 240z"/></g>`;

const lendo = (entra) => moldura('lendo', html`<g class="k-corpo">${PERNAS}${TRONCO}<g class="k-le">${olho(98, 146)}${olho(142, 146)}</g>${OCULOS}${traco('M110 172q10 7 20 0', 5)}${LIVRO}
  ${membro('M52 178Q24 198 44 222')}${membro('M188 178Q216 198 196 222')}</g>`, { entra });

export const LENDO = lendo('cai');
export const LENDO_NO_LUGAR = lendo('fica');
