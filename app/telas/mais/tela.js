// O que a pessoa fez fora do treino: as nove atividades, "Fiz outra coisa" e os hábitos.
import { ATIVIDADES, OUTRAS } from '../../nucleo/atividades.js';
import { chaveDoDia, hojeOuODia } from '../../nucleo/datas.js';
import { habitosDe } from '../../nucleo/habitos.js';
import { balao } from '../../pecas/balao.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { APONTA } from '../../pecas/kilo/aponta.js';
import { kiloDoBotao } from '../../pecas/pose-da-atividade.js';
import { topo } from '../../pecas/topo.js';

const comNome = (nome) => html` data-v="${nome}"`;
const atividade = ([nome, botao]) => html`<button data-a="escolhe-atividade"${comNome(nome)}>${kiloDoBotao(nome)}${botao}</button>`;

const osHabitos = (caderno, hoje) => html`<div class="empurra entra">${botaoGrande('cria-um-habito', 'Criar um hábito', { classe: ' botao--alto' })}</div>
    ${habitosDe(caderno, hoje).length ? botaoLiso('abre-habitos', 'Meus hábitos', { classe: ' entra' }) : ''}`;

const outraCoisa = ({ texto }, lado) => html`<section class="tela tela--outra-atividade">
    ${topo({ volta: 'volta-para-as-atividades', texto: 'Voltar', lado })}
    ${balao('Me conta o que foi!')}${APONTA}
    <div class="entra"><label class="rotulo" for="fName">O que você fez?</label><input id="fName" class="campo" data-in="nome-da-atividade" value="${texto}" placeholder="Vôlei na praia" autocomplete="off" maxlength="60"></div>
    <div class="lado-a-lado entra" role="group" aria-label="Atividades">${OUTRAS.map((nome) => botaoLiso('escolhe-atividade', nome, { dados: comNome(nome) }))}</div>
    <div class="empurra entra">${botaoGrande('escolhe-a-escrita', 'Continuar', { classe: ' botao--alto' })}</div>
  </section>`;

/** Fora de hoje, o dia aparece no alto. Quem está corrigindo uma atividade só troca ela: os hábitos ficam de fora. */
export function desenha({ caderno, tela, agora }) {
  const hoje = chaveDoDia(agora), lado = tela.dia === hoje ? '' : html`<span class="topo-meio">${hojeOuODia(tela.dia, hoje)}</span>`;
  if (tela.outra) return outraCoisa(tela.outra, lado);
  return html`<section class="tela tela--mais">
    ${topo({ volta: 'sai-das-atividades', texto: tela.de.nome === 'hoje' ? 'Hoje' : 'Voltar', lado })}
    <h1 class="entra">O que você fez?</h1>
    <div class="atividades entra">${ATIVIDADES.map(atividade)}</div>
    ${botaoLiso('fiz-outra-coisa', 'Fiz outra coisa', { classe: ' entra' })}
    ${tela.ficha ? '' : osHabitos(caderno, hoje)}
  </section>`;
}
