// O mês com o anel de cada dia, os filtros e o dia escolhido.
import { assuntosLigados, separaPorDia } from '../../nucleo/assuntos.js';
import { folhaDoMes, mesDe } from '../../nucleo/calendario.js';
import { resultadoDoDia } from '../../nucleo/comparacao.js';
import { DIAS_DA_SEMANA, dataDaChave, porExtenso } from '../../nucleo/datas.js';
import { lista, maiuscula, minuscula, plural } from '../../nucleo/palavras.js';
import { html } from '../../pecas/html.js';
import { legenda } from '../../pecas/legenda.js';
import { alto } from './alto.js';
import { anelEmPartes, anelInteiro } from './anel.js';
import { oDia } from './dia.js';

const CORES = [['up', 'Subiu'], ['keep', 'Igual'], ['down', 'Dia fraco'], ['free', 'Outra']];
const EM_PALAVRAS = { up: 'subiu', keep: 'igual', down: 'dia fraco', free: 'outra atividade' };
const TUDO = 'tudo', TREINO = 'treino';

const VISTAS = html`<div class="vistas entra" role="group" aria-label="Como ver"><button data-a="abre-semana" aria-pressed="false">Semana</button><button data-a="abre-mes" aria-pressed="true">Mês</button></div>`;

const filtros = (ligados, filtro) => html`<div class="filtros entra" role="group" aria-label="O que mostrar">${[{ id: TUDO, nome: 'Tudo' }, ...ligados].map(({ id, nome }) =>
  html`<button class="assunto--${id}" data-a="filtra-mes" data-v="${id}" aria-pressed="${id === filtro}">${nome}</button>`)}</div>`;

/** O que cada dia mostra: { anel, classe, feito }. feito é para quem ouve a tela. */
function comTudo(dia, { separado, ligados }) {
  const partes = ligados.map(({ id, nome, encheu }) => ({ id, nome, cheia: encheu(separado, dia) })), cheias = partes.filter(({ cheia }) => cheia);
  return { anel: anelEmPartes(partes), classe: '', feito: lista(cheias.map(({ nome }) => minuscula(nome))) };
}
/** No treino, a cor é a do resultado. Com o pontinho, mais de uma coisa no dia. */
function comOTreino(dia, { separado: { caderno, treinados } }) {
  const rodadas = treinados.get(dia) || [], resultado = resultadoDoDia(caderno, rodadas), quantas = rodadas.length;
  const feito = resultado ? `${EM_PALAVRAS[resultado]}${quantas > 1 ? `, ${quantas} anotações` : ''}` : '';
  return { anel: anelInteiro(resultado && `cor-${resultado}`), classe: quantas > 1 ? ' tem-mais' : '', feito };
}
function comUmAssunto(dia, { separado, ligados, filtro }) {
  const { id, nome, encheu } = ligados.find((assunto) => assunto.id === filtro), cheio = encheu(separado, dia);
  return { anel: anelInteiro(cheio && `assunto--${id}`), classe: '', feito: cheio ? minuscula(nome) : '' };
}
const noDia = (filtro) => ({ [TUDO]: comTudo, [TREINO]: comOTreino })[filtro] ?? comUmAssunto;

/** O dia que ainda não chegou não tem anel, e tocar nele diz isso. */
function botaoDoDia(dia, situacao) {
  const { hoje, escolhido, filtro } = situacao, data = dataDaChave(dia), aindaVem = dia > hoje;
  const { anel, classe, feito } = aindaVem ? { anel: '', classe: ' ainda-vem', feito: '' } : noDia(filtro)(dia, situacao);
  return html`<button class="dia-do-mes${classe}${dia === hoje ? ' is-hoje' : ''}" data-a="escolhe-dia" data-d="${dia}" aria-pressed="${dia === escolhido}" aria-label="${porExtenso(data)}${feito ? `: ${feito}` : ''}">${anel}<span>${data.getDate()}</span></button>`;
}

function mesInteiro(mes, situacao) {
  const { vazios, dias } = folhaDoMes(mes);
  return html`<div class="cartao quadro-do-mes entra">
      ${DIAS_DA_SEMANA.map((letra) => html`<b aria-hidden="true">${letra}</b>`)}${Array.from({ length: vazios }, () => html`<span></span>`)}
      ${dias.map((dia) => botaoDoDia(dia, situacao))}
    </div>`;
}

function osTreinos(mes, noMes, { treinados }) {
  const quantos = folhaDoMes(mes).dias.filter((dia) => treinados.has(dia)).length;
  return html`<div class="entra">${legenda(CORES)}</div>
    <p class="dica entra">${quantos ? `${plural(quantos, 'dia', 'dias')} de treino em ${noMes}.` : `Nenhum treino anotado em ${noMes}.`}</p>`;
}

/** Sem escolha, o mês de agora abre com o dia de hoje. */
function diaEscolhido({ dia: pedido }, mes, hoje) {
  if (pedido && mesDe(pedido) === mes) return pedido;
  return mes === mesDe(hoje) ? hoje : null;
}

export function desenhaMes({ caderno, tela, agora, hoje, recado }) {
  const mes = tela.mes || mesDe(hoje), escolhido = diaEscolhido(tela, mes, hoje), separado = separaPorDia(caderno), ligados = assuntosLigados(caderno);
  const soOTreino = ligados.length === 1, filtro = soOTreino ? TREINO : [TUDO, ...ligados.map(({ id }) => id)].find((id) => id === tela.filtro) ?? TUDO;
  const { primeiro } = folhaDoMes(mes), nome = primeiro.toLocaleDateString('pt-BR', { month: 'long' }), noMes = `${nome} de ${primeiro.getFullYear()}`, desteAno = mes.slice(0, 4) === hoje.slice(0, 4);
  return html`<section class="tela tela--mes">
    ${alto({ acao: 'muda-mes', titulo: maiuscula(desteAno ? nome : noMes), comprido: !desteAno, antes: 'Mês anterior', depois: 'Próximo mês' })}
    ${VISTAS}
    ${soOTreino ? '' : filtros(ligados, filtro)}
    ${mesInteiro(mes, { separado, ligados, filtro, hoje, escolhido })}
    ${filtro === TREINO ? osTreinos(mes, noMes, separado) : ''}
    ${escolhido ? oDia(escolhido, { separado, hoje, agora }) : html`<p class="cartao entra">Toca num dia pra ver como ele foi.</p>`}
    ${recado}
  </section>`;
}
