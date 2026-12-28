// Dança de fone, com as notas subindo: a dança e o hábito do lazer.
import { html } from '../html.js';
import { FELIZ, PERNAS, TRONCO, membro, moldura, traco } from './corpo.js';

const FONE = html`${traco('M44 146Q44 66 120 66T196 146', 9)}<rect class="k-fone" x="30" y="128" width="26" height="46" rx="12"/><rect class="k-fone" x="184" y="128" width="26" height="46" rx="12"/>`;
const NOTAS = [[226, 84], [4, 92]].map(([x, y]) => html`<g class="k-nota"><circle class="k-anilha" cx="${x}" cy="${y}" r="8"/><path d="M${x + 7} ${y}V${y - 28}q10 2 12 12"/></g>`);

const danca = (entra) => moldura('danca', html`${PERNAS}<g class="k-corpo">${TRONCO}${FONE}${FELIZ}<g class="k-balanco k-balanco--e">${membro('M56 182Q28 184 14 170')}</g><g class="k-balanco k-balanco--d">${membro('M184 182Q212 184 226 170')}</g></g>${NOTAS}`, { entra });

export const DANCA = danca('cai');
export const DANCA_NO_LUGAR = danca('fica');
