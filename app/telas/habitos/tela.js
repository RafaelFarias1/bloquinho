// Todos os hábitos da pessoa, até os pausados. Tocar em um abre a tela dele.
import { chaveDoDia } from '../../nucleo/datas.js';
import { diasEscritos, habitosDe } from '../../nucleo/habitos.js';
import { balao } from '../../pecas/balao.js';
import { botaoGrande } from '../../pecas/botoes.js';
import { caraNoLugar } from '../../pecas/cara-do-habito.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { LENDO } from '../../pecas/kilo/lendo.js';
import { topo } from '../../pecas/topo.js';

const linha = ({ id, nome, cara, dias, pausado }) => html`<li class="entra"><button class="habito" data-a="abre-habito" data-h="${id}">${caraNoLugar(cara)}<b>${nome}<small>${pausado ? 'Pausado' : diasEscritos(dias)}</small></b>${ICONE.segue}</button></li>`;

const nenhum = html`${balao('Bora criar o primeiro?')}${LENDO}
    <div class="empurra entra">${botaoGrande('cria-um-habito', 'Criar um hábito', { classe: ' botao--alto' })}</div>`;

export function desenha({ caderno, agora }) {
  const habitos = habitosDe(caderno, chaveDoDia(agora));
  return html`<section class="tela tela--habitos">
    ${topo({ volta: 'sai-dos-habitos', texto: 'Voltar' })}
    <h1 class="entra">Meus hábitos</h1>
    ${habitos.length ? html`<ol>${habitos.map(linha)}</ol>` : nenhum}
  </section>`;
}
