// O alto da tela Hoje: o nome, o fogo e os sete dias.
import { semanaDe } from '../../nucleo/calendario.js';
import { DIAS_DA_SEMANA, chaveDoDia, porExtenso } from '../../nucleo/datas.js';
import { fogoDe, tamanhoDoFogo } from '../../nucleo/fogo.js';
import { plural } from '../../nucleo/palavras.js';
import { diasTreinados } from '../../nucleo/rodadas.js';
import { chama } from '../../pecas/chama.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { CABECA } from '../../pecas/kilo/cabeca.js';

const botaoDoFogo = ({ semanas }) => html`<button class="liso liso--topo liso--fogo" data-a="abre-fogo" aria-label="${semanas ? `Fogo aceso, ${plural(semanas, 'semana seguida', 'semanas seguidas')}` : 'Fogo apagado'}">${chama(tamanhoDoFogo(semanas))}${semanas}</button>`;

export function semana({ caderno, agora }) {
  const treinados = diasTreinados(caderno), hoje = chaveDoDia(agora);
  const dias = semanaDe(agora).map((data) => ({ data, chave: chaveDoDia(data), rodadas: treinados.get(chaveDoDia(data)) || [] }));
  const bolinha = ({ data, chave, rodadas }, i) => html`<button class="dia${rodadas.length ? ' is-feito' : ''}${chave === hoje ? ' is-hoje' : ''}" data-a="calendario" data-d="${chave}" aria-label="${porExtenso(data)}${rodadas.length ? ', treinou' : ''}">
      <span>${rodadas.length ? html`<span class="carimba">${ICONE.feito}</span>` : ''}</span>${DIAS_DA_SEMANA[i]}</button>`;
  return html`<header class="topo"><h1 class="marca">${CABECA}Kilo</h1>${botaoDoFogo(fogoDe(caderno, agora))}</header>
    <div class="semana entra" role="group" aria-label="Esta semana">${dias.map(bolinha)}</div>`;
}
