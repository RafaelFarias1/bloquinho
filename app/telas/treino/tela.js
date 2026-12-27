// O treino: os exercícios, o próximo da vez e o resultado da rodada.
import { comparaRodada } from '../../nucleo/comparacao.js';
import { diaEMes, hora, mesmoDia, porExtenso } from '../../nucleo/datas.js';
import { resumoDoRegistro } from '../../nucleo/progresso.js';
import { estaCompleta, registrosDaRodada, rodadaMostrada } from '../../nucleo/rodadas.js';
import { tecnicaDe } from '../../nucleo/tecnicas.js';
import { treinoDe, ultimoRegistro } from '../../nucleo/treinos.js';
import { PALAVRA_DO_VEREDITO } from '../../nucleo/veredito.js';
import { carimbo } from '../../pecas/carimbo.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { comparacaoDaRodada } from './comparacao.js';

const botaoGrande = (acao, texto, dados = '') => html`<button class="btn btn--go btn--wide btn--xl go-next" data-a="${acao}"${dados}>${ICONE.comeca}<span>${texto}</span></button>`;

/** Tudo o que a tela precisa saber da rodada mostrada: a aberta ou a última feita. */
function situacao(caderno, treino) {
  const rodada = rodadaMostrada(caderno, treino.id), andando = Boolean(rodada && !rodada.closedAt);
  const itens = treino.exercises.map((exercicio) => ({
    exercicio,
    feito: rodada ? registrosDaRodada(caderno, rodada.id).filter(({ eid }) => eid === exercicio.id).at(-1) : null,
    ultimo: ultimoRegistro(caderno, exercicio.id),
  }));
  const feitos = itens.filter(({ feito }) => feito).length;
  return {
    treino, rodada, andando, itens, feitos,
    proximo: andando ? itens.find(({ feito }) => !feito) : null,
    completo: Boolean(rodada && rodada.closedAt && estaCompleta(caderno, treino, rodada)),
    comparacao: rodada && feitos ? comparaRodada(caderno, treino, rodada) : null,
  };
}

function subtitulo({ treino, rodada, andando, completo, feitos }, agora) {
  if (!rodada) return 'ainda não feito';
  const hoje = mesmoDia(rodada.startedAt, agora), quantos = `${feitos} de ${treino.exercises.length} feitos`;
  if (andando) return `começou ${hoje ? 'hoje' : `em ${diaEMes(rodada.startedAt)}`} às ${hora(rodada.startedAt)} · ${quantos}`;
  return `${completo ? 'feito' : quantos} ${hoje ? 'hoje' : `em ${porExtenso(new Date(rodada.startedAt))}`}`;
}

function topo(vez, { caderno, recente, agora }) {
  const { treino, rodada, andando, proximo, completo, feitos, comparacao } = vez, temExercicio = treino.exercises.length > 0;
  if (andando) {
    if (!proximo) return '';
    return botaoGrande('faz-exercicio', `${feitos ? 'Próximo' : 'Primeiro'}: ${proximo.exercicio.name || 'exercício'}`, html` data-e="${proximo.exercicio.id}"`);
  }
  if (!rodada) return temExercicio ? botaoGrande('comeca-treino', 'Começar treino') : '';
  return html`${completo ? html`<p class="alldone"><span class="hl${recente.fechou ? ' hl--swipe' : ''}" style="--c:var(--up)">Treino fechado!</span></p>` : ''}
    ${comparacao ? comparacaoDaRodada({ caderno, treino, rodada, comparacao, final: true, nova: recente.fechou, agora }) : ''}
    ${temExercicio ? botaoGrande('comeca-treino', 'Começar treino de novo') : ''}`;
}

const vereditoCurto = ({ tech, verdict }) => (tech !== 'time' && verdict
  ? html` <span class="delta delta--sm delta--${verdict}">${PALAVRA_DO_VEREDITO[verdict]}</span>` : '');

function linha({ exercicio, feito, ultimo }, { andando, proximo, feitos }, { recente, agora }) {
  const registro = feito || ultimo, nome = exercicio.name || 'Exercício sem nome';
  const daVez = proximo?.exercicio === exercicio && feitos > 0;
  const classe = `${feito ? ' is-done' : ''}${daVez ? ' is-next' : ''}${recente.feito === exercicio.id ? ' just-done' : ''}`;
  const quando = registro ? `${feito && andando ? 'agora' : diaEMes(registro.ts)}: ${resumoDoRegistro(registro)}` : 'ainda sem registro';
  return html`<li class="ex${classe}" id="row-${exercicio.id}">
      <span class="cb" aria-hidden="true">${feito ? carimbo(feito.ts, `${exercicio.id}:cb`, agora) : ''}</span>
      <button class="ex-main" data-a="faz-exercicio" data-e="${exercicio.id}">
        <span class="ex-name"><span class="strike">${nome}</span></span>
        <span class="ex-info">${tecnicaDe(exercicio).nome} · ${quando}${registro ? vereditoCurto(registro) : ''}</span>
      </button>
      <button class="btn-round btn-round--quiet" data-a="historico" data-e="${exercicio.id}" aria-label="Histórico de ${exercicio.name || 'exercício'}">${ICONE.grafico}</button>
    </li>`;
}

export function desenha(estado) {
  const { caderno, agora } = estado, treino = treinoDe(caderno, estado.tela.wid), vez = situacao(caderno, treino);
  const { andando, feitos, itens, rodada, comparacao } = vez;
  return html`<nav class="crumbs"><button class="link link--back" data-a="volta-ao-caderno">${ICONE.voltar}caderno</button><span class="runhead">treino nº ${caderno.workouts.indexOf(treino) + 1} de ${caderno.workouts.length}</span><button class="link link--tab" data-a="edita-treino">${ICONE.caneta}editar</button></nav>
  <h1 class="t-title">${treino.name || 'Treino sem nome'}</h1>
  <p class="t-note">${subtitulo(vez, agora)}</p>
  ${topo(vez, estado)}
  <ol class="exlist">${itens.map((item) => linha(item, vez, estado))}</ol>
  ${itens.length ? '' : html`<p class="t-muted empty">Esse treino tá vazio. <button class="link" data-a="edita-treino">Adicionar exercícios</button></p>`}
  ${andando && comparacao ? comparacaoDaRodada({ caderno, treino, rodada, comparacao, final: false, agora }) : ''}
  ${andando && feitos ? html`<p class="end-w"><button class="link" data-a="encerra-treino">encerrar o treino por aqui</button></p>` : ''}`;
}
