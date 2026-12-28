// Abre os braços para um abraço, com dois corações: o tema Céu.
import { html } from '../html.js';
import { PERNAS, TRONCO, membro, moldura, traco } from './corpo.js';

const ROSTO = html`${traco('M87 154q11 -16 22 0')}${traco('M131 154q11 -16 22 0')}${traco('M98 168q22 26 44 0')}`;
const BRACOS = html`<g class="k-abre k-abre--e">${membro('M56 172Q28 158 -2 166')}</g><g class="k-abre k-abre--d">${membro('M184 172Q212 158 242 166')}</g>`;
const CORACOES = html`<path class="k-coracao k-bate" d="M212 104C180 82 194 60 212 76C230 60 244 82 212 104z"/><path class="k-coracao k-flutua" d="M30 105.9C12.4 93.8 20.1 81.7 30 90.5C39.9 81.7 47.6 93.8 30 105.9z"/>`;

export const ABRACA = moldura('abraca', html`<g class="k-corpo">${PERNAS}${TRONCO}${ROSTO}${BRACOS}</g>${CORACOES}`, { entra: 'fica' });
