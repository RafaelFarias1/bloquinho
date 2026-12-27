// As abas de baixo e o rodapé numerado das telas principais.
import { html } from './html.js';
import { ICONE } from './icones.js';

export const ABAS = [
  { nome: 'caderno', titulo: 'Caderno', icone: ICONE.caderno },
  { nome: 'calendario', titulo: 'Calendário', icone: ICONE.calendario },
  { nome: 'conta', titulo: 'Conta', icone: ICONE.pessoa },
];
export const lugarDaAba = (nome) => ABAS.findIndex((aba) => aba.nome === nome);

function botao({ nome, titulo, icone }, aberta) {
  const daVez = nome === aberta;
  return html`<button class="tabb${daVez ? ' on' : ''}" data-a="aba" data-v="${nome}"${daVez ? html` aria-current="page"` : ''}>${icone}<span>${titulo}</span></button>`;
}

export const abas = (aberta) => html`<nav class="tabbar" aria-label="Seções">${ABAS.map((aba) => botao(aba, aberta))}</nav>`;

/** Cada aba é uma folha numerada da caderneta. */
export const rodape = (nome) => html`<footer class="folio" aria-hidden="true"><span>Bloquinho</span><span>folha ${lugarDaAba(nome) + 1} de ${ABAS.length}</span></footer>`;
