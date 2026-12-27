// As abas de baixo.
import { html } from './html.js';
import { ICONE } from './icones.js';

export const ABAS = [
  { nome: 'hoje', titulo: 'Treino', icone: ICONE.treino },
  { nome: 'calendario', titulo: 'Calendário', icone: ICONE.calendario },
  { nome: 'conta', titulo: 'Conta', icone: ICONE.pessoa },
];
export const lugarDaAba = (nome) => ABAS.findIndex((aba) => aba.nome === nome);

function botao({ nome, titulo, icone }, aberta) {
  const daVez = nome === aberta;
  return html`<button class="tabb${daVez ? ' on' : ''}" data-a="aba" data-v="${nome}"${daVez ? html` aria-current="page"` : ''}><span>${icone}</span>${titulo}</button>`;
}

export const abas = (aberta) => html`<nav class="tabbar" aria-label="Seções">${ABAS.map((aba) => botao(aba, aberta))}</nav>`;
