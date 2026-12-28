// A pergunta da primeira vez: a pessoa já segue uma dieta?
import { balao } from '../../pecas/balao.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { COZINHA } from '../../pecas/kilo/cozinha.js';
import { topo } from '../../pecas/topo.js';

export const desenha = () => html`<section class="tela tela--dieta-inicio">
    ${topo({ volta: 'volta-para-hoje', texto: 'Voltar' })}
    ${balao('Você já segue uma dieta?')}${COZINHA}
    <p class="entra">Se já tem a sua, coloca aqui.<br>Eu sigo ela com você.</p>
    <div class="empurra entra">${botaoGrande('tenho-dieta', 'Tenho a minha', { classe: ' botao--alto' })}</div>
    ${botaoLiso('nao-tenho-dieta', 'Não tenho, só vou anotar', { classe: ' entra' })}
    <p class="dica entra">Dá para mudar quando quiser.</p>
  </section>`;
