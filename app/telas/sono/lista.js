// As noites e os cochilos dos últimos 7 dias. Tocar em um abre a folha para corrigir ou apagar.
import { chaveDoDia, dataDaChave, diaDaSemana } from '../../nucleo/datas.js';
import { duracao, horaDoRelogio } from '../../nucleo/hora-de-dormir.js';
import { maiuscula } from '../../nucleo/palavras.js';
import { COMO_ACORDOU, listaDoSono, minutosDe, somaDias } from '../../nucleo/sono.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';

/** "Hoje", "Ontem" ou "Quinta-feira, 22". */
export function nomeDoDia(dia, agora) {
  const hoje = chaveDoDia(agora);
  if (dia === hoje) return 'Hoje';
  return dia === somaDias(hoje, -1) ? 'Ontem' : maiuscula(diaDaSemana(dataDaChave(dia)));
}

const NOMES = Object.fromEntries(COMO_ACORDOU);
function linha(sono) {
  const { id, deitou, acordou, como } = sono, resposta = como ? `, ${NOMES[como]}` : '';
  return html`<button class="sono-anotado" data-a="corrige-sono" data-s="${id}"><span>${acordou
    ? html`<b>${horaDoRelogio(deitou)} às ${horaDoRelogio(acordou)}</b><small>${duracao(minutosDe([sono]))}${resposta}</small>`
    : html`<b>Deitou às ${horaDoRelogio(deitou)}</b><small>Falta a hora de acordar${resposta}</small>`}</span>${ICONE.segue}</button>`;
}

export function lista(caderno, agora) {
  const dias = listaDoSono(caderno, agora);
  return html`<div class="sonos entra"><h2>Últimos 7 dias</h2>
    ${dias.length ? dias.map(({ dia, minutos, sonos }) => html`<div class="cartao"><h3 class="linha"><span>${nomeDoDia(dia, agora)}</span>${minutos === null ? '' : html`<b>${duracao(minutos)}</b>`}</h3>${sonos.map(linha)}</div>`) : html`<p>Nada anotado ainda.</p>`}</div>`;
}
