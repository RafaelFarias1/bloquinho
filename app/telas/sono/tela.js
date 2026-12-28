// A tela Sono: a hora de acordar, quanto sono dá, os botões e a lista dos últimos dias. Longe da hora de deitar, ela vira a do cochilo.
import { chaveDoDia } from '../../nucleo/datas.js';
import { COCHILO, MINUTO, duracao, ehCochilo, horaDeAcordar, horaDoRelogio, horaEscrita, metaDoSono, metaEscrita, sonoQueResta } from '../../nucleo/hora-de-dormir.js';
import { AVISO_DO_ALARME } from '../../pecas/aviso-do-alarme.js';
import { balao } from '../../pecas/balao.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { contador } from '../../pecas/contador.js';
import { folhaDoKilo } from '../../pecas/folha-do-kilo.js';
import { html } from '../../pecas/html.js';
import { APONTA_ESPIANDO } from '../../pecas/kilo/aponta.js';
import { BOCEJA } from '../../pecas/kilo/boceja.js';
import { maisMenos } from '../../pecas/mais-menos.js';
import { topo } from '../../pecas/topo.js';
import { lista } from './lista.js';

const daNoite = (caderno, hora, agora) => html`<h2>Acordar às</h2>
      ${maisMenos({ acao: 'anda-hora-de-acordar', valor: horaEscrita(hora), menos: 'Mais cedo', mais: 'Mais tarde' })}
      <p>Dá <b>${duracao(sonoQueResta(hora, agora))}</b> de sono</p>`;

const doCochilo = (minutos, agora) => html`<h2>Acordar em</h2>
      ${maisMenos({ acao: 'anda-cochilo', valor: duracao(minutos), menos: 'Menos tempo', mais: 'Mais tempo' })}
      <p>Às <b>${horaDoRelogio(agora + minutos * MINUTO)}</b></p>`;

/** tela.plano é a hora e a meta de quando a pessoa entrou: mudar a hora aqui dentro não troca a noite pelo cochilo no meio do toque. */
export function desenha({ caderno, tela, agora }) {
  const cochilo = ehCochilo(tela.plano, agora), hora = horaDeAcordar(caderno), meta = metaDoSono(caderno, chaveDoDia(agora)), minutos = tela.cochilo ?? COCHILO;
  const fala = cochilo ? 'Bora um cochilo?' : sonoQueResta(hora, agora) < meta ? 'Pouquinho… deita já!' : 'Tô com um sono…';
  return html`<section class="tela tela--sono">
    ${topo({ volta: 'volta-para-hoje', texto: 'Hoje', lado: html`<span class="topo-meio">Agora são ${horaDoRelogio(agora)}</span>` })}
    ${balao(fala)}${BOCEJA}
    <div class="cartao hora-de-acordar${cochilo ? ' hora-de-acordar--cochilo' : ''} entra">
      ${cochilo ? doCochilo(minutos, agora) : daNoite(caderno, hora, agora)}
      ${AVISO_DO_ALARME}
    </div>
    <div class="entra">${botaoGrande('vai-dormir', 'Vou dormir', { dados: cochilo ? html` data-n="${minutos}"` : '', classe: ' botao--alto' })}</div>
    <div class="lado-a-lado entra">${botaoLiso('respira-antes', 'Respirar antes')}${botaoLiso('ja-dormi', 'Já dormi')}</div>
    ${botaoLiso('abre-meta-do-sono', `Meta: ${metaEscrita(meta)}`, { classe: ' entra' })}
    ${lista(caderno, agora)}
  </section>`;
}

/** A folha para escolher quantas horas por noite. */
export const desenhaMeta = ({ caderno, agora }) => folhaDoKilo({
  titulo: 'Quantas horas por noite?', fecha: 'fecha-folha', kilo: APONTA_ESPIANDO,
  conteudo: html`<p>A meta nova vale de hoje em diante.</p>
    ${contador({ nome: 'Meta', acao: 'anda-meta-do-sono', valor: html`<output>${duracao(metaDoSono(caderno, chaveDoDia(agora)))}</output>`, menos: 'Meia hora a menos', mais: 'Meia hora a mais' })}
    ${botaoGrande('fecha-folha', 'Pronto')}`,
});
