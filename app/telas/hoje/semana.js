// O alto da tela Hoje, com o nome, a meta e o fogo, e os sete dias da semana, com o visto nos treinados.
import { semanaDe } from '../../nucleo/calendario.js';
import { DIAS_DA_SEMANA, chaveDoDia, porExtenso } from '../../nucleo/datas.js';
import { fogoDe, tamanhoDoFogo } from '../../nucleo/fogo.js';
import { metaDe } from '../../nucleo/meta-com-prazo.js';
import { plural } from '../../nucleo/palavras.js';
import { diasTreinados } from '../../nucleo/rodadas.js';
import { botaoLiso } from '../../pecas/botoes.js';
import { chama } from '../../pecas/chama.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { CABECA } from '../../pecas/kilo/cabeca.js';

const botaoDoFogo = ({ semanas }) => html`<button class="liso liso--topo liso--fogo" data-a="abre-fogo" aria-label="${semanas ? `Fogo aceso, ${plural(semanas, 'semana seguida', 'semanas seguidas')}` : 'Fogo apagado'}">${chama(tamanhoDoFogo(semanas))}${semanas}</button>`;

/** A barra pequena, com as anilhas que já entraram, ou o convite para quem não tem meta. */
function botaoDaMeta(meta) {
  if (!meta) return botaoLiso('escolhe-meta', 'Escolher meta', { classe: ' liso--topo liso--convite' });
  const { anilhas, semanas } = meta;
  return html`<button class="liso liso--topo liso--meta" data-a="abre-meta" aria-label="Sua meta: ${anilhas} de ${semanas} anilhas">${ICONE.anilha}${anilhas} de ${semanas}</button>`;
}

export const alto = ({ caderno, agora }) => html`<header class="topo"><h1 class="marca">${CABECA}<span>Kilo</span></h1><div class="do-alto">${botaoDaMeta(metaDe(caderno, agora))}${botaoDoFogo(fogoDe(caderno, agora))}</div></header>`;

export function semana({ caderno, agora }) {
  const treinados = diasTreinados(caderno), hoje = chaveDoDia(agora);
  const dias = semanaDe(agora).map((data) => ({ data, chave: chaveDoDia(data), rodadas: treinados.get(chaveDoDia(data)) || [] }));
  const bolinha = ({ data, chave, rodadas }, i) => html`<button class="dia${rodadas.length ? ' is-feito' : ''}${chave === hoje ? ' is-hoje' : ''}" data-a="calendario" data-d="${chave}" aria-label="${porExtenso(data)}${rodadas.length ? ', treinou' : ''}">
      <span>${rodadas.length ? html`<span class="carimba">${ICONE.feito}</span>` : ''}</span>${DIAS_DA_SEMANA[i]}</button>`;
  return html`<div class="semana entra" role="group" aria-label="Esta semana">${dias.map(bolinha)}</div>`;
}
