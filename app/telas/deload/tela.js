// O Kilo avisa que é hora da semana mais leve. A pessoa aceita ou deixa para outra.
import { fogoDe, tamanhoDoFogo } from '../../nucleo/fogo.js';
import { balao } from '../../pecas/balao.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { chama } from '../../pecas/chama.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { REDE } from '../../pecas/kilo/rede.js';

export function desenha({ caderno, agora }) {
  const linha = (qual, icone, texto) => html`<li><span class="${qual}">${icone}</span>${texto}</li>`;
  return html`<section class="tela tela--deload">
    ${balao('Essa semana é de deload!')}${REDE}
    <h1 class="entra">Pega leve e segue</h1>
    <ul class="cartao entra">
      ${linha('das-series', ICONE.treino, 'Metade das séries')}
      ${linha('do-fogo', chama(tamanhoDoFogo(fogoDe(caderno, agora).semanas)), 'O fogo continua aceso')}
      ${linha('da-semana', ICONE.calendario, 'Semana que vem, normal')}
    </ul>
    <div class="empurra pilha entra">${botaoGrande('aceita-deload', 'Fechado!')}${botaoLiso('adia-deload', 'Deixa para outra semana')}</div>
  </section>`;
}
