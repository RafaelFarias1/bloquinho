// Pedala, com as rodas girando e o vento passando: a bicicleta.
import { html } from '../html.js';
import { TRONCO, membro, moldura, olho, piscando, traco } from './corpo.js';

const PERNA = membro('M108 194L118 240h14');
const roda = (x, lado) => html`<circle class="k-roda" cx="${x}" cy="222" r="33"/><g class="k-gira k-gira--${lado}"><path class="k-raio" d="M${x - 26} 222h52M${x} 196v52"/></g>`;
const QUADRO = html`<path class="k-quadro" d="M46 222L92 190L116 224L172 182M92 190H168M172 182L196 222M172 182L166 160H182M46 222H116"/>`;
const VENTO = ['M22 92h-30', 'M12 132h-24'].map((d) => html`<g class="k-vento"><path d="${d}"/></g>`);

const pedala = (entra) => moldura('pedala', html`<g class="k-corpo"><g class="k-pedal">${PERNA}</g>${roda(46, 'tras')}${roda(196, 'frente')}${QUADRO}
  <g transform="translate(22 28) scale(.72)">${TRONCO}${piscando(html`${olho(108)}${olho(152)}`)}${traco('M110 172q18 20 36 0')}</g>
  <g class="k-pedal k-pedal--outro">${PERNA}</g>${membro('M150 150Q172 146 178 160')}</g>${VENTO}`, { entra });

export const PEDALA = pedala('cai');
export const PEDALA_NO_LUGAR = pedala('fica');
