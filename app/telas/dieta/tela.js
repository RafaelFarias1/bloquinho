// A dieta da pessoa: os alimentos de cada refeição, e a tela de escrever ou colar mais.
import { comArtigo, refeicaoDe } from '../../nucleo/comida.js';
import { segueDieta } from '../../nucleo/dieta.js';
import { balao } from '../../pecas/balao.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { COZINHA } from '../../pecas/kilo/cozinha.js';
import { LENDO } from '../../pecas/kilo/lendo.js';
import { refeicoes } from '../../pecas/refeicoes.js';
import { topo } from '../../pecas/topo.js';

const alimento = ({ nome, quanto }, i) => html`<li><span><b>${nome}</b>${quanto ? html`<small>${quanto}</small>` : ''}</span><button class="redondo redondo--fundo" data-a="tira-alimento" data-i="${i}" aria-label="Tirar ${nome}">${ICONE.tira}</button></li>`;

/** tela.listas são os alimentos de cada refeição, ainda sem guardar. */
export function desenha({ caderno, tela }) {
  const { nome, artigo } = refeicaoDe(tela.refeicao), alimentos = tela.listas[tela.refeicao];
  return html`<section class="tela tela--dieta">
    ${topo({ volta: 'sai-da-dieta', texto: 'Voltar', lado: html`<span class="topo-meio">Sua dieta</span>` })}
    ${refeicoes('refeicao-da-dieta', tela.refeicao)}
    <div class="linha entra"><div><h1>${artigo === 'a' ? 'Sua' : 'Seu'} ${nome.toLowerCase()}</h1><p>O que você come todo dia</p></div>${COZINHA}</div>
    <div class="cartao da-dieta entra">${alimentos.length ? html`<ul>${alimentos.map(alimento)}</ul>` : html`<p>Nada aqui ainda</p>`}</div>
    ${botaoLiso('poe-alimentos', html`${ICONE.poe}Pôr ou colar alimentos`, { classe: ' entra' })}
    <div class="empurra entra">${botaoGrande('guarda-dieta', 'Guardar dieta', { classe: ' botao--alto' })}</div>
    ${segueDieta(caderno) ? botaoLiso('para-de-seguir', 'Parar de seguir', { classe: ' entra' }) : ''}
  </section>`;
}

/** tela.texto é o que a pessoa já escreveu. */
export function desenhaPor({ tela }) {
  const refeicao = refeicaoDe(tela.refeicao);
  return html`<section class="tela tela--dieta-por">
    ${topo({ volta: 'volta-para-a-dieta', texto: 'Voltar', lado: html`<span class="topo-meio">${refeicao.nome}</span>` })}
    ${balao('Escreve ou cola aqui!')}${LENDO}
    <div class="entra"><label class="rotulo" for="alimentos">Um alimento por linha</label><textarea id="alimentos" class="campo" data-in="alimentos" rows="5">${tela.texto}</textarea></div>
    <p class="dica entra">Eu separo o nome da quantidade.</p>
    <div class="empurra entra">${botaoGrande('junta-alimentos', `Pôr n${comArtigo(refeicao)}`, { classe: ' botao--alto' })}</div>
  </section>`;
}
