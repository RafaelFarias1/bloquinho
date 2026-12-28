// Uma refeição para anotar: como ela foi, para quem não tem dieta, ou a lista da dieta já marcada.
import { COMO_FOI, NO_PRATO, anotada, comArtigo, quantoComeu, refeicaoDe } from '../../nucleo/comida.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { COME } from '../../pecas/kilo/come.js';
import { JOIA_NO_LUGAR } from '../../pecas/kilo/joia.js';
import { RI_NO_LUGAR } from '../../pecas/kilo/ri.js';
import { SATISFEITO_NO_LUGAR } from '../../pecas/kilo/satisfeito.js';
import { opcao } from '../../pecas/opcao.js';
import { refeicoes } from '../../pecas/refeicoes.js';
import { respostas } from '../../pecas/respostas.js';
import { botaoDaDieta } from './botao-da-dieta.js';

const POSES = { caprichei: SATISFEITO_NO_LUGAR, normal: JOIA_NO_LUGAR, besteira: RI_NO_LUGAR };
const COM_KILO = COMO_FOI.filter(([valor]) => valor in POSES).map(([valor, nome]) => [valor, nome, POSES[valor]]);
const [NAO_COMI, NOME_DO_NAO_COMI] = COMO_FOI.find(([valor]) => !(valor in POSES));

const noPrato = (prato) => html`<div class="no-prato entra" role="group" aria-labelledby="no-prato"><p id="no-prato">No prato teve</p>
      <div class="marcaveis">${NO_PRATO.map(([valor, nome]) => opcao('no-prato', nome, prato.includes(valor), { dados: html` data-v="${valor}"` }))}</div></div>`;

const semDieta = ({ caderno, refeicao, ficha: { como, prato }, jaAnotou }) => html`<h1 class="entra" id="como-foi">Como foi ${comArtigo(refeicao)}?</h1>
    <div class="como-foi entra" role="group" aria-labelledby="como-foi">${respostas('como-foi', COM_KILO, como)}${opcao('como-foi', NOME_DO_NAO_COMI, como === NAO_COMI, { dados: html` data-v="${NAO_COMI}"` })}</div>
    ${como === NAO_COMI ? '' : noPrato(prato)}
    ${jaAnotou ? '' : botaoDaDieta(caderno)}
    <div class="empurra entra">${botaoGrande('anota-refeicao', 'Anotar')}</div>`;

const alimento = ({ nome, quanto, comi }, i) => html`<button class="alimento" data-a="marca-alimento" data-i="${i}" aria-pressed="${comi}"><i>${ICONE.feito}</i><b>${nome}</b>${quanto ? html`<span>${quanto}</span>` : ''}</button>`;

function rotuloDoBotao({ lista, outra }) {
  if (outra) return 'Anotar';
  return lista.every(({ comi }) => comi) ? `${quantoComeu(lista)}!` : quantoComeu(lista);
}

const comDieta = ({ caderno, refeicao: { nome, artigo }, ficha, jaAnotou }) => html`<div class="titulo-da-lista entra"><h1>${artigo === 'a' ? 'Sua' : 'Seu'} ${nome.toLowerCase()}</h1><p>Desmarca o que não comeu.</p></div>
    <div class="cartao alimentos entra">${ficha.lista.map(alimento)}</div>
    ${botaoLiso('comi-outra-coisa', ficha.outra ? `Outra coisa: ${ficha.outra}` : 'Comi outra coisa', { classe: ' entra' })}
    <div class="empurra entra">${botaoGrande('anota-refeicao', rotuloDoBotao(ficha))}</div>
    ${jaAnotou ? '' : botaoDaDieta(caderno)}`;

/** Uma refeição já anotada abre do jeito em que foi anotada, e dá para deixar sem anotar. */
export function anotar({ caderno, tela, ficha }) {
  const partes = { caderno, ficha, refeicao: refeicaoDe(tela.refeicao), jaAnotou: Boolean(anotada(caderno, tela.dia, tela.refeicao)) };
  return html`${refeicoes('escolhe-refeicao', tela.refeicao)}${COME}
    ${ficha.lista ? comDieta(partes) : semDieta(partes)}
    ${partes.jaAnotou ? botaoLiso('deixa-sem-anotar', 'Deixar sem anotar', { classe: ' entra' }) : ''}`;
}
