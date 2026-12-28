// A comida de hoje ou a de ontem: a lista das 4 refeições, uma delas para anotar ou a outra coisa que a pessoa comeu.
import { ontemDe } from '../../nucleo/agua.js';
import { comidaDoDia } from '../../nucleo/comida.js';
import { botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { topo } from '../../pecas/topo.js';
import { anotar } from './anotar.js';
import { doDia } from './do-dia.js';
import { outraCoisa } from './outra-coisa.js';

/** De ontem, o "Hoje" volta para a comida de hoje. */
const oAlto = (ehOntem, meio) => (ehOntem
  ? topo({ volta: 'abre-comida', texto: 'Hoje', lado: html`<span class="topo-meio">Comida de ontem</span>` })
  : topo({ volta: 'volta-para-hoje', texto: 'Hoje', meio, lado: botaoLiso('comida-de-ontem', 'Ontem', { classe: ' liso--topo' }) }));

/** tela.refeicao é a que está aberta, ou null na lista do dia. ficha é o que a pessoa está marcando nela. */
export function desenha({ caderno, tela, agora, ficha }) {
  const ehOntem = tela.dia === ontemDe(agora), { anotadas, total } = comidaDoDia(caderno, tela.dia);
  if (tela.outra) return outraCoisa(tela, ficha);
  return html`<section class="tela tela--comida${tela.refeicao ? '' : ' tela--comida-do-dia'}">
    ${oAlto(ehOntem, tela.refeicao ? 'Comida de hoje' : `${anotadas} de ${total}`)}
    ${tela.refeicao ? anotar({ caderno, tela, ficha }) : doDia({ caderno, tela, ehOntem })}
  </section>`;
}
