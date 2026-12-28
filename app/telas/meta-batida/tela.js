// A barra encheu: os números do dia em que isso aconteceu, sem dizer que foi por causa da meta.
import { nomeDoPrazo } from '../../nucleo/meta-com-prazo.js';
import { numero } from '../../nucleo/numeros.js';
import { plural } from '../../nucleo/palavras.js';
import { balao } from '../../pecas/balao.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { barra } from '../../pecas/kilo/barra.js';
import { CAEM_PAPEIS } from '../../pecas/papeis.js';
import { topo } from '../../pecas/topo.js';

const linha = (nome, valor) => html`<p class="linha"><span>${nome}</span><b>${valor}</b></p>`;

export function desenha({ caderno }) {
  const { semanas, batida } = caderno.settings.metaComPrazo, { exercicio, treinos, maiorFogo, durou } = batida;
  return html`<section class="tela tela--batida com-papeis">
    ${CAEM_PAPEIS}${topo({ volta: 'volta-para-hoje', texto: 'Treino', lado: botaoLiso('encerra-meta', 'Encerrar meta', { classe: ' liso--topo' }) })}
    ${balao('A barra encheu!')}${barra({ anilhas: semanas, semanas })}
    <h1 class="entra">Meta batida!</h1>
    <div class="cartao entra">
      ${exercicio ? linha(exercicio.nome || 'Exercício', html`${numero(exercicio.de)}${ICONE.seta}<span class="subiu-para">${numero(exercicio.para)} kg</span>`) : ''}
      ${linha(`Treinos em ${durou === semanas ? nomeDoPrazo(semanas) : `${durou} semanas`}`, treinos)}
      ${linha('Maior fogo', plural(maiorFogo, 'semana', 'semanas'))}
    </div>
    <div class="empurra pilha entra">${botaoGrande('escolhe-meta', 'Nova meta')}${botaoLiso('continua-com-essa', 'Continuar com essa')}</div>
  </section>`;
}
