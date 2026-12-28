// Os treinos da semana, um bloco para cada: os feitos têm o visto. Vai dentro de um cartão.
import { html } from './html.js';
import { ICONE } from './icones.js';

export function treinosDaSemana(titulo, { treinos, meta }) {
  const bloco = (_, i) => html`<span class="${i < treinos ? 'is-feito' : ''}">${i < treinos ? ICONE.feito : ''}</span>`;
  return html`<p class="linha"><span>${titulo}</span><span>${treinos} de ${meta}</span></p>
      <div class="blocos-da-semana" aria-hidden="true">${Array.from({ length: meta }, bloco)}</div>`;
}
