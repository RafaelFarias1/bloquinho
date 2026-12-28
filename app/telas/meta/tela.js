// A meta andando: o Kilo com a barra, as semanas batidas e a semana de treinos, água, dieta e sono.
import { domingoDe } from '../../nucleo/calendario.js';
import { treinoEmDestaque } from '../../nucleo/destaque.js';
import { fogoDe } from '../../nucleo/fogo.js';
import { ateQuando, metaDe, nomeDoTipo } from '../../nucleo/meta-com-prazo.js';
import { plural } from '../../nucleo/palavras.js';
import { semanaDaMeta } from '../../nucleo/semana-da-meta.js';
import { botaoLiso } from '../../pecas/botoes.js';
import { corDoCuidado } from '../../pecas/cor-do-cuidado.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { barra } from '../../pecas/kilo/barra.js';
import { topo } from '../../pecas/topo.js';
import { treinarAgora } from '../../pecas/treinar-agora.js';

/** A barra para no fim, mas o número é o que a pessoa fez: "6 de 5". */
const linha = ({ id, nome, feitos, meta }) => html`<p class="linha-da-meta">${corDoCuidado(id)}<b>${nome}</b>
      <span class="quanto-andou" aria-hidden="true"><i class="cor-do-cuidado--${id}" style="width:${Math.round(Math.min(feitos / meta, 1) * 100)}%"></i></span><span>${feitos} de ${meta}</span></p>`;

function convite({ treinos, meta }) {
  const falta = meta - treinos;
  return falta > 0 ? `${falta === 1 ? 'Falta' : 'Faltam'} ${plural(falta, 'treino', 'treinos')}. Bora!` : 'Bora treinar';
}

export function desenha({ caderno, agora }) {
  const meta = metaDe(caderno, agora);
  return html`<section class="tela tela--meta is-andando">
    ${topo({ volta: 'volta-para-hoje', texto: 'Hoje', lado: botaoLiso('muda-meta', html`${ICONE.edita}Mudar`, { classe: ' liso--topo' }) })}
    ${barra(meta)}
    <div class="semanas-da-meta entra"><h1><b>${meta.anilhas}</b> de ${meta.semanas} semanas</h1><p>${nomeDoTipo(meta.tipo)} ${ateQuando(meta)}</p></div>
    <div class="cartao semana-da-meta entra"><h2>Esta semana</h2>${semanaDaMeta(caderno, agora).map(linha)}
      ${meta.comeco > domingoDe(agora) ? html`<p class="comeca-depois">A barra começa no domingo.</p>` : ''}</div>
    <div class="empurra entra">${treinarAgora(treinoEmDestaque(caderno), convite(fogoDe(caderno, agora)))}</div>
  </section>`;
}
