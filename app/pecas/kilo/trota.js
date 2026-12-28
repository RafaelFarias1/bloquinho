// Corre no lugar, com o vento passando: a meta Secar, a corrida e a caminhada.
import { html } from '../html.js';
import { TRONCO, membro, moldura, olho, piscando } from './corpo.js';

const VENTO = ['M14 110h-34', 'M4 152h-26', 'M16 196h-38'].map((d) => html`<g class="k-vento"><path d="${d}"/></g>`);

const trota = (entra) => moldura('trota', html`<g class="k-corpo"><g class="k-passo">${membro('M100 216v30h16')}</g><g class="k-passo">${membro('M140 216v30h16')}</g>
  ${TRONCO}${piscando(html`${olho(106)}${olho(150)}`)}<path class="k-tinta" d="M108 170h38q-2 20 -19 20t-19 -20z"/>
  <g class="k-vaivem">${membro('M54 170Q30 186 46 208')}</g><g class="k-vaivem">${membro('M186 170Q212 176 214 150')}</g></g>${VENTO}`, { entra });

export const TROTA = trota('fica');
export const TROTA_CAINDO = trota('cai');
