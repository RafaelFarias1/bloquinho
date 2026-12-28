// Os ícones do app, em traço grosso e sem contorno.
import { html } from './html.js';

const traco = (d, grossura = 3) => html`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${grossura}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
/** A seta que se risca, do peso de hoje para o da próxima vez. */
const SETA = html`<svg class="ic seta" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1" d="M4 12h15"/><path pathLength="1" d="M13 5l7 7-7 7"/></svg>`;

export const ICONE = {
  volta: traco('M15 5l-7 7 7 7'),
  segue: traco('M9 5l7 7-7 7'),
  sobe: traco('M5 15l7-7 7 7', 3.2),
  desce: traco('M5 9l7 7 7-7', 3.2),
  feito: traco('M5 13l5 5L19 7', 4),
  edita: traco('M4 20l1-5L16 4l4 4L9 19z', 2.6),
  grafico: traco('M4 18l5-6 4 3 7-9'),
  tira: traco('M4 12h16', 3.2),
  poe: traco('M4 12h16M12 4v16', 3.2),
  seta: SETA,
  treino: traco('M8 12h8M6 6v12M18 6v12M2.5 9.5v5M21.5 9.5v5', 2.6),
  calendario: traco('M4 7h16v13H4zM4 11h16M8 4v4M16 4v4', 2.6),
  anilha: traco('M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5', 3.4),
  casa: traco('M4 11l8-7 8 7v9H4zM10 20v-5h4v5', 2.6),
  gota: traco('M12 3q-7 8-7 12a7 7 0 0 0 14 0q0-4-7-12z', 2.6),
  lua: traco('M20 14A8.500 8.500 0 1 1 10 4a7 7 0 0 0 10 10z', 2.6),
  comida: traco('M12 8.500C10 6 4 6.500 4 13c0 5 3 8 5.500 8 1 0 1.500-.500 2.500-.500s1.500.500 2.500.500C17 21 20 18 20 13c0-6.500-6-7-8-4.500zM12 8.500Q12 4.500 15.500 3', 2.6),
  livro: traco('M12 6q-4-3-9-2v14q5-1 9 2q4-3 9-2V4q-5-1-9 2zM12 6v14', 2.8),
  desfaz: traco('M8 5L4 9l4 4M4 9h10a5 5 0 0 1 0 10h-4', 2.8),
  pessoa: traco('M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8M4 21q1-7 8-7t8 7', 2.6),
};

const ONDAS = html`<path d="M15.4 9c1.3 1.7 1.3 4.3 0 6M18.2 6.3c2.6 3.2 2.6 8.2 0 11.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`;
const MUDO = html`<path d="M15.5 9.5l5 5M20.5 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`;
export const iconeDoSom = (ligado) => html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 9.5h3.6L12 5.4v13.2l-4.9-4.1H3.5z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>${ligado ? ONDAS : MUDO}</svg>`;
