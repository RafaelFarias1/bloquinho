// Escolher o tema. Cada quadro tem as cores do próprio tema, e tocar nele pinta a página para a pessoa ver.
import { botaoGrande } from '../../pecas/botoes.js';
import { chave } from '../../pecas/chave.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { ABRACA } from '../../pecas/kilo/abraca.js';
import { ACENA_NO_LUGAR } from '../../pecas/kilo/acena.js';
import { JOIA_NO_LUGAR } from '../../pecas/kilo/joia.js';
import { DE_OCULOS } from '../../pecas/kilo/oculos.js';
import { opcao } from '../../pecas/opcao.js';
import { TEMAS } from '../../pecas/temas.js';
import { topo } from '../../pecas/topo.js';

const POSES = { dark: ACENA_NO_LUGAR, light: JOIA_NO_LUGAR, noite: DE_OCULOS, ceu: ABRACA };

const quadro = (valor, nome) => html`<span class="tema" data-theme="${valor}">${POSES[valor]}<span class="amostras"><i></i><i></i><i></i></span>${nome}<span class="escolhido">${ICONE.feito}</span></span>`;

/** naTela é o tema que aparece agora: com a chave ligada, o que o celular escolheu. */
export function desenha({ tela, naTela }) {
  const botao = ([valor, nome]) => opcao('prova-tema', quadro(valor, nome), valor === naTela, { dados: html` id="tema-${valor}" data-v="${valor}"`, uma: true });
  return html`<section class="tela tela--temas">
    ${topo({ volta: 'aba', texto: 'Voltar', dados: html` data-v="${tela.de}"` })}
    <h1 class="entra" id="qual-tema">Qual combina com você?</h1>
    <div class="temas entra" role="radiogroup" aria-labelledby="qual-tema">${TEMAS.map(botao)}</div>
    <div class="entra">${chave('junta-com-celular', 'Mudar junto com o celular', tela.provando === 'auto', { dados: html` id="junto"`, menor: true })}</div>
    <div class="empurra entra">${botaoGrande('usa-tema', 'Usar este')}</div>
  </section>`;
}
