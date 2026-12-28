// A água de hoje ou a de ontem: os copos, a água que sobe e o Kilo boiando.
import { GARRAFA, MAIS_COPOS, aguaDoDia, falaDaAgua, metaDaAgua, ontemDe, temSede } from '../../nucleo/agua.js';
import { chaveDoDia } from '../../nucleo/datas.js';
import { balao } from '../../pecas/balao.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { contador } from '../../pecas/contador.js';
import { folhaDoKilo } from '../../pecas/folha-do-kilo.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { APONTA_ESPIANDO } from '../../pecas/kilo/aponta.js';
import { BOIA } from '../../pecas/kilo/boia.js';
import { SEDE } from '../../pecas/kilo/sede.js';
import { topo } from '../../pecas/topo.js';

const ONDA = `M0 14q20 -14 40 0${'t40 0'.repeat(30)}V900H0z`;
const onda = (qual) => html`<svg class="onda onda--${qual}" width="1240" height="900" viewBox="0 0 1240 900" aria-hidden="true"><path d="${ONDA}"/></svg>`;

/** A onda de trás, o Kilo e a da frente sobem juntos. parte é quanto da meta já foi, de 0 a 1. */
const mar = (parte, fala, kilo) => html`<div class="mar"><div class="nivel" id="nivel" style="--parte:${parte.toFixed(3)}">${onda('de-tras')}<div class="no-mar">${balao(fala)}${kilo}</div>${onda('da-frente')}</div></div>`;

const oAlto = (ehOntem) => (ehOntem
  ? topo({ volta: 'abre-agua', texto: 'Hoje', lado: html`<span class="topo-meio">Água de ontem</span>` })
  : topo({ volta: 'volta-para-hoje', texto: 'Hoje', meio: 'Água de hoje', lado: botaoLiso('agua-de-ontem', 'Ontem', { classe: ' liso--topo' }) }));

/** tela.dia é o dia de ontem. Sem ele, é a água de hoje. A meta só muda de hoje em diante, então a de ontem não é um botão. */
export function desenha({ caderno, tela, agora }) {
  const ehOntem = tela.dia === ontemDe(agora), agua = aguaDoDia(caderno, ehOntem ? tela.dia : chaveDoDia(agora)), { copos, meta, parte } = agua;
  const fala = ehOntem ? 'Esqueceu algum copo?' : falaDaAgua(agua, agora), semLugar = html`${copos >= MAIS_COPOS ? ' disabled' : ''}`;
  return html`<section class="tela tela--agua">
    ${mar(parte, fala, !ehOntem && temSede(agua, agora) ? SEDE : BOIA)}
    ${oAlto(ehOntem)}
    <p class="quantos-copos entra"><output>${copos}</output>${ehOntem ? html`<span>de ${meta} copos</span>` : html`<button data-a="abre-meta-da-agua">de ${meta} copos</button>`}</p>
    <div class="empurra entra">${botaoGrande('bebeu', 'Bebi um copo', { dados: html` data-n="1"${semLugar}` })}</div>
    <div class="mais-agua entra">${botaoLiso('bebeu', `Garrafa, ${GARRAFA} copos`, { dados: html` data-n="${GARRAFA}"${semLugar}` })}${botaoLiso('tira-copo', html`${ICONE.desfaz}Tirar 1`, { dados: copos ? '' : html` disabled` })}</div>
  </section>`;
}

/** A folha para escolher quantos copos por dia. */
export const desenhaMeta = ({ caderno, agora }) => folhaDoKilo({
  titulo: 'Quantos copos por dia?', fecha: 'fecha-folha', kilo: APONTA_ESPIANDO,
  conteudo: html`<p>8 é só um ponto de partida. Cada copo tem 250 ml.</p>
    ${contador({ nome: 'Copos por dia', acao: 'anda-meta-da-agua', valor: html`<output>${metaDaAgua(caderno, chaveDoDia(agora))}</output>`, menos: 'Menos copos por dia', mais: 'Mais copos por dia' })}
    ${botaoGrande('fecha-folha', 'Pronto')}`,
});
