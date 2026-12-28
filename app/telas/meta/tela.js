// A meta andando: o Kilo com a barra, as semanas batidas e os treinos até agora.
import { domingoDe } from '../../nucleo/calendario.js';
import { treinoEmDestaque } from '../../nucleo/destaque.js';
import { fogoDe } from '../../nucleo/fogo.js';
import { ateQuando, metaDe, nomeDoTipo } from '../../nucleo/meta-com-prazo.js';
import { plural } from '../../nucleo/palavras.js';
import { botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { barra } from '../../pecas/kilo/barra.js';
import { topo } from '../../pecas/topo.js';
import { treinarAgora } from '../../pecas/treinar-agora.js';
import { treinosDaSemana } from '../../pecas/treinos-da-semana.js';

/** Sem data, ou depois de passar do total, não há mais quanto falta: fica só o número de treinos. */
function ateAgora({ treinos, total }) {
  if (total === null) return html`<p class="linha ate-agora"><span>Até agora</span><span>${plural(treinos, 'treino', 'treinos')}</span></p>`;
  return html`<p class="linha ate-agora"><span>Até agora</span><span>${treinos} de ${total} treinos</span></p>
      <div class="quanto-andou" aria-hidden="true"><i style="width:${Math.round((treinos / total) * 100)}%"></i></div>`;
}

function convite({ treinos, meta }) {
  const falta = meta - treinos;
  return falta > 0 ? `${falta === 1 ? 'Falta' : 'Faltam'} ${plural(falta, 'treino', 'treinos')}. Bora!` : 'Bora treinar';
}

export function desenha({ caderno, agora }) {
  const meta = metaDe(caderno, agora), fogo = fogoDe(caderno, agora);
  return html`<section class="tela tela--meta">
    ${topo({ volta: 'volta-para-hoje', texto: 'Treino', lado: botaoLiso('muda-meta', html`${ICONE.edita}Mudar`, { classe: ' liso--topo' }) })}
    ${barra(meta)}
    <div class="semanas-da-meta entra"><h1><b>${meta.anilhas}</b> de ${meta.semanas} semanas</h1><p>${nomeDoTipo(meta.tipo)} ${ateQuando(meta)}</p></div>
    <div class="cartao treinos-da-semana entra">${treinosDaSemana('Esta semana', fogo)}${ateAgora(meta)}
      ${meta.comeco > domingoDe(agora) ? html`<p class="comeca-depois">A barra começa no domingo.</p>` : ''}</div>
    <div class="empurra entra">${treinarAgora(treinoEmDestaque(caderno), convite(fogo))}</div>
  </section>`;
}
