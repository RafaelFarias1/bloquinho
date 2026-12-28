// Espreguiça na frente do sol: quem acabou de acordar e a meta Ter energia.
import { html } from '../html.js';
import { FELIZ, PERNAS, TRONCO, membro, moldura } from './corpo.js';

const RAIOS = Array.from({ length: 12 }, (_, i) => html`<path d="M120 38V18" transform="rotate(${i * 30} 120 150)"/>`);
const SOL = html`<circle class="k-anilha k-sol" cx="120" cy="150" r="98"/><g class="k-raios">${RAIOS}</g>`;

const espreguica = (entra) => moldura('espreguica', html`${PERNAS}<g class="k-corpo">${TRONCO}${FELIZ}
  <g class="k-bracada">${membro('M56 160Q22 128 34 84')}</g><g class="k-bracadb">${membro('M184 160Q218 128 206 84')}</g></g>`, { entra, fora: SOL });

export const ESPREGUICA = espreguica('fica');
export const ESPREGUICA_CAINDO = espreguica('cai');
