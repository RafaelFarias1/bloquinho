// Os ícones do app, em traço de caneta.
import { html } from './html.js';

/** Os do Kilo: traço grosso, sem contorno. */
const traco = (d, grossura = 3) => html`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${grossura}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
/** A seta que se risca, do peso de hoje para o da próxima vez. */
const SETA = html`<svg class="ic seta" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1" d="M4 12h15"/><path pathLength="1" d="M13 5l7 7-7 7"/></svg>`;

export const ICONE = {
  volta: traco('M15 5l-7 7 7 7'),
  segue: traco('M9 5l7 7-7 7'),
  feito: traco('M5 13l5 5L19 7', 4),
  edita: traco('M4 20l1-5L16 4l4 4L9 19z', 2.6),
  grafico: traco('M4 18l5-6 4 3 7-9'),
  tira: traco('M4 12h16', 3.2),
  poe: traco('M4 12h16M12 4v16', 3.2),
  seta: SETA,
  treino: traco('M8 12h8M6 6v12M18 6v12M2.5 9.5v5M21.5 9.5v5', 2.6),
  comeca: html`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5 19 12 7 19.5Z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`,
  visto: html`<svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M3.5 12.5 9 18.5 21 3.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  celular: html`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>`,
  compartilha: html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M8 10H6v10h12V10h-2"/></svg>`,
  mais: html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/></svg>`,
  menu: html`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>`,
  voltar: html`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19.5 12H5M11 5.5 4.5 12 11 18.5"/></svg>`,
  xis: html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>`,
  antes: html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>`,
  depois: html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 5.5 16 12l-6.5 6.5"/></svg>`,
  adiante: html`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 5.5 16 12l-6.5 6.5"/></svg>`,
  calendario: traco('M4 7h16v13H4zM4 11h16M8 4v4M16 4v4', 2.6),
  pessoa: traco('M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8M4 21q1-7 8-7t8 7', 2.6),
};

const ONDAS = html`<path d="M15.4 9c1.3 1.7 1.3 4.3 0 6M18.2 6.3c2.6 3.2 2.6 8.2 0 11.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`;
const MUDO = html`<path d="M15.5 9.5l5 5M20.5 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`;
export const iconeDoSom = (ligado) => html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 9.5h3.6L12 5.4v13.2l-4.9-4.1H3.5z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>${ligado ? ONDAS : MUDO}</svg>`;
