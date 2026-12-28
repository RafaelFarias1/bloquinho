// Um hábito para criar ou mudar: o nome, o Kilo dele e os dias da semana. E a pergunta antes de apagar.
import { ontemDe } from '../../nucleo/agua.js';
import { chaveDoDia, DIAS_DA_SEMANA } from '../../nucleo/datas.js';
import { CARAS, DIAS_POR_EXTENSO, eraDiaDoHabito, foiFeito, habitoDe } from '../../nucleo/habitos.js';
import { balao } from '../../pecas/balao.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { caraCaindo, caraNoLugar } from '../../pecas/cara-do-habito.js';
import { folhaDoKilo } from '../../pecas/folha-do-kilo.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { EMBALA_ESPIANDO } from '../../pecas/kilo/embala.js';
import { opcao } from '../../pecas/opcao.js';
import { topo } from '../../pecas/topo.js';

const comNome = (valor, nome) => html` data-v="${valor}" aria-label="${nome}"`;
const cara = ([valor, nome], escolhida) => opcao('cara-do-habito', caraNoLugar(valor), valor === escolhida, { dados: comNome(valor, nome), uma: true });
const dia = (letra, i, dias) => opcao('dia-do-habito', letra, dias.includes(i), { dados: comNome(i, DIAS_POR_EXTENSO[i]) });

/** Marca ou desmarca o dia anterior, se ele era um dos escolhidos. */
function botaoDeOntem(caderno, id, agora) {
  const ontem = ontemDe(agora);
  if (!eraDiaDoHabito(caderno, id, ontem)) return '';
  const feito = foiFeito(caderno, id, ontem);
  return opcao('marca-ontem', html`${feito ? ICONE.feito : ''}Ontem`, feito, { dados: html` data-d="${ontem}" data-v="${feito ? 0 : 1}"` });
}

const pausarEApagar = ({ pausado }) => html`<div class="lado-a-lado entra">${botaoLiso('pausa-habito', pausado ? 'Retomar' : 'Pausar', { dados: html` data-v="${pausado ? 0 : 1}"` })}${botaoLiso('apaga-habito', 'Apagar')}</div>`;

export function desenha({ caderno, tela: { id, ficha }, agora }) {
  const guardado = id && habitoDe(caderno, id, chaveDoDia(agora));
  return html`<section class="tela tela--habito">
    ${topo({ volta: 'sai-do-habito', texto: 'Voltar', lado: guardado ? botaoDeOntem(caderno, id, agora) : '' })}
    ${balao('Me conta. Eu marco com você!')}${caraCaindo(ficha.cara)}
    <div class="entra"><label class="rotulo" for="nome-do-habito">Qual hábito?</label><input id="nome-do-habito" class="campo" data-in="nome-do-habito" value="${ficha.nome}" placeholder="Ler 10 páginas" autocomplete="off" maxlength="60"></div>
    <div class="entra"><p class="rotulo" id="que-kilo">Que Kilo aparece?</p><div class="caras" role="radiogroup" aria-labelledby="que-kilo">${CARAS.map((uma) => cara(uma, ficha.cara))}</div></div>
    <div class="entra"><p class="rotulo" id="quais-dias">Quais dias?</p><div class="dias-do-habito" role="group" aria-labelledby="quais-dias">${DIAS_DA_SEMANA.map((letra, i) => dia(letra, i, ficha.dias))}</div></div>
    <div class="empurra entra">${botaoGrande('guarda-habito', id ? 'Salvar' : 'Criar', { classe: ' botao--alto' })}</div>
    ${guardado ? pausarEApagar(guardado) : ''}
  </section>`;
}

export const desenhaPergunta = ({ nome, pausado }) => folhaDoKilo({
  titulo: 'Apagar este hábito?', fecha: 'fecha-folha', kilo: EMBALA_ESPIANDO,
  conteudo: html`<p><b>${nome}</b> sai de todos os seus aparelhos, com todas as marcas. Não dá para desfazer.</p>
    <p>${pausado ? 'Ele já está pausado, com as marcas guardadas.' : 'Se quiser só dar um tempo, pausa: as marcas ficam guardadas.'}</p>
    ${pausado ? botaoGrande('fecha-folha', 'Deixar pausado') : botaoGrande('pausa-em-vez', 'Só pausar')}
    ${botaoLiso('apaga-de-vez', 'Apagar de vez')}
    ${botaoLiso('fecha-folha', 'Voltar')}`,
});
