// A explicação de cada técnica.
import { TECNICAS } from '../../nucleo/tecnicas.js';
import { balao } from '../../pecas/balao.js';
import { botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { APONTA } from '../../pecas/kilo/aponta.js';
import { topo } from '../../pecas/topo.js';

const PRIMEIRAS = 3;
const tecnica = (uma) => html`<li class="cartao entra"><h2>${uma.nome}</h2><p>${uma.regra(uma)}</p></li>`;

/** tela.de é a aba de onde a pessoa veio: hoje ou conta. */
export function desenha({ tela }) {
  const todas = Object.values(TECNICAS), aVista = tela.todas ? todas : todas.slice(0, PRIMEIRAS);
  return html`<section class="tela tecnicas">
    ${topo({ volta: 'aba', texto: tela.de === 'conta' ? 'Conta' : 'Hoje', dados: html` data-v="${tela.de}"` })}
    <h1 class="sr">Técnicas</h1>
    ${balao('Eu te explico cada uma.')}${APONTA}
    <ol>${aVista.map(tecnica)}</ol>
    ${tela.todas ? '' : botaoLiso('ver-todas-as-tecnicas', 'Ver as outras técnicas', { classe: ' entra' })}
  </section>`;
}
