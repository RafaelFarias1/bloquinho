// O que a pessoa comeu fora da dieta, e se foi no lugar da lista ou além dela.
import { comArtigo, refeicaoDe } from '../../nucleo/comida.js';
import { balao } from '../../pecas/balao.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { RI } from '../../pecas/kilo/ri.js';
import { opcao } from '../../pecas/opcao.js';
import { topo } from '../../pecas/topo.js';

/** tela.outra é o que ela está escrevendo: { texto, noLugar }. ficha.outra é o que já estava anotado. */
export function outraCoisa({ refeicao: id, outra: { texto, noLugar } }, ficha) {
  const refeicao = refeicaoDe(id), dele = `d${refeicao.artigo === 'a' ? 'ela' : 'ele'}`;
  const onde = (valor, nome) => opcao('onde-foi-outra', nome, noLugar === valor, { dados: html` data-v="${valor ? 1 : 0}"`, uma: true });
  return html`<section class="tela tela--outra-coisa">
    ${topo({ volta: 'volta-da-outra', texto: 'Voltar', lado: html`<span class="topo-meio">${refeicao.nome}</span>` })}
    ${balao('Acontece! Anota e segue.')}${RI}
    <div class="entra"><label class="rotulo" for="outra-comida">O que você comeu?</label><input id="outra-comida" class="campo" type="text" data-in="outra-comida" value="${texto}" autocomplete="off"></div>
    <div class="entra"><p class="rotulo" id="onde-foi">E ${comArtigo(refeicao)} da dieta?</p>
      <div class="lado-a-lado" role="radiogroup" aria-labelledby="onde-foi">${onde(true, `No lugar ${dele}`)}${onde(false, `Além ${dele}`)}</div></div>
    ${ficha.outra ? botaoLiso('tira-outra-coisa', 'Tirar a outra coisa', { classe: ' entra' }) : ''}
    <div class="empurra entra">${botaoGrande('anota-outra-coisa', 'Anotar', { classe: ' botao--alto' })}</div>
  </section>`;
}
