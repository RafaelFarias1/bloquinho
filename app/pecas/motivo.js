// O motivo de um treino abaixo do normal, ou o convite para anotar.
import { nomeDoMotivo } from '../nucleo/atividades.js';
import { lista } from '../nucleo/palavras.js';
import { html } from './html.js';

export function linhaDoMotivo(rodada) {
  const motivos = (rodada.reasons || []).map(nomeDoMotivo), nota = rodada.reasonNote;
  const abre = (texto) => html`<button class="link" data-a="abre-motivo" data-s="${rodada.id}">${texto}</button>`;
  if (!motivos.length && !nota) return html`<p class="why">Ficou abaixo do normal. ${abre('anotar o motivo')}</p>`;
  const contou = nota ? `${motivos.length ? ' · ' : ''}“${nota}”` : '';
  return html`<p class="why"><span class="t-label">motivo</span> ${lista(motivos)}${contou} ${abre('mudar')}</p>`;
}
