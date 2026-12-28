// Quanto a pessoa dormiu e como acordou.
import { duracao, horaDoRelogio } from '../../nucleo/hora-de-dormir.js';
import { maiuscula } from '../../nucleo/palavras.js';
import { minutosDe } from '../../nucleo/sono.js';
import { botaoGrande } from '../../pecas/botoes.js';
import { comoAcordou } from '../../pecas/como-acordou.js';
import { html } from '../../pecas/html.js';
import { ESPREGUICA_CAINDO } from '../../pecas/kilo/espreguica.js';
import { topo } from '../../pecas/topo.js';

const diaCurto = (quando) => maiuscula(new Date(quando).toLocaleDateString('pt-BR', { weekday: 'long' }).replace('-feira', ''));

/** sonos são os que acabaram juntos: quase sempre um só. */
export function desenha({ sonos }) {
  const [{ acordou, como }] = sonos;
  return html`<section class="tela tela--acordei">
    ${topo({ volta: 'volta-para-hoje', texto: 'Hoje', lado: html`<span class="topo-meio">${diaCurto(acordou)}, ${horaDoRelogio(acordou)}</span>` })}
    ${ESPREGUICA_CAINDO}
    <div class="quanto-dormiu entra"><h1>${duracao(minutosDe(sonos))}</h1><p>de sono</p></div>
    ${comoAcordou('como-acordei', como)}
    <div class="empurra entra">${botaoGrande('volta-para-hoje', 'Bom dia!', { classe: ' botao--alto' })}</div>
  </section>`;
}
