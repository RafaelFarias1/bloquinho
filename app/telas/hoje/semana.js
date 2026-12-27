// O alto da tela Hoje: o nome, quantos treinos na semana e os sete dias.
import { semanaDe } from '../../nucleo/calendario.js';
import { DIAS_DA_SEMANA, chaveDoDia, porExtenso } from '../../nucleo/datas.js';
import { plural } from '../../nucleo/palavras.js';
import { diasTreinados } from '../../nucleo/rodadas.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { CABECA } from '../../pecas/kilo/cabeca.js';

export function semana({ caderno, agora }) {
  const treinados = diasTreinados(caderno), hoje = chaveDoDia(agora);
  const dias = semanaDe(agora).map((data) => ({ data, chave: chaveDoDia(data), rodadas: treinados.get(chaveDoDia(data)) || [] }));
  const quantos = dias.reduce((soma, { rodadas }) => soma + rodadas.length, 0);
  const bolinha = ({ data, chave, rodadas }, i) => html`<button class="dia${rodadas.length ? ' is-feito' : ''}${chave === hoje ? ' is-hoje' : ''}" data-a="calendario" data-d="${chave}" aria-label="${porExtenso(data)}${rodadas.length ? ', treinou' : ''}">
      <span>${rodadas.length ? html`<span class="carimba">${ICONE.feito}</span>` : ''}</span>${DIAS_DA_SEMANA[i]}</button>`;
  return html`<header class="topo"><h1 class="marca">${CABECA}Kilo</h1><span class="topo-semana">${plural(quantos, 'treino', 'treinos')} na semana</span></header>
    <div class="semana entra" role="group" aria-label="Esta semana">${dias.map(bolinha)}</div>`;
}
