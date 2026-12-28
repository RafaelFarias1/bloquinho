// O prazo acabou com a barra incompleta: a pessoa continua até encher ou começa outra meta.
import { metaDe } from '../../nucleo/meta-com-prazo.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { barra } from '../../pecas/kilo/barra.js';
import { topo } from '../../pecas/topo.js';

export function desenha({ caderno, agora }) {
  const meta = metaDe(caderno, agora);
  return html`<section class="tela tela--meta">
    ${topo({ volta: 'volta-para-hoje', texto: 'Treino' })}
    ${barra(meta)}
    <div class="fim-do-prazo entra"><h1>Você pôs ${meta.anilhas} de ${meta.semanas} anilhas!</h1><p>O prazo acabou. Quer continuar até encher ou começar uma meta nova?</p></div>
    <div class="empurra pilha entra">${botaoGrande('continua-ate-encher', 'Continuar até encher')}${botaoLiso('escolhe-meta', 'Nova meta')}</div>
  </section>`;
}
