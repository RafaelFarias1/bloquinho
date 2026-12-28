// Tudo o que já foi anotado de um exercício: o gráfico e a lista dos treinos.
import { diaEMes, emQuantoTempo } from '../../nucleo/datas.js';
import { pontosDoGrafico, quantoSubiu, separaPorTreino } from '../../nucleo/historico.js';
import { numero } from '../../nucleo/numeros.js';
import { plural } from '../../nucleo/palavras.js';
import { diferenca, pesoMaisAlto } from '../../nucleo/progresso.js';
import { ehLeve, tecnicaDe } from '../../nucleo/tecnicas.js';
import { exercicioDe, nomeEmPartes, registroAnterior, registrosDoExercicio, treinoDe } from '../../nucleo/treinos.js';
import { balao } from '../../pecas/balao.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { JOIA } from '../../pecas/kilo/joia.js';
import { quanto } from '../../pecas/quanto.js';
import { topo } from '../../pecas/topo.js';
import { MEDIDAS, grafico } from './grafico.js';

const ULTIMOS = 3;

/** O que vai em destaque na linha e o resto do que foi feito. */
function feito(registro) {
  if (registro.tech === 'time') return [`${numero(registro.total)} min`, registro.km ? `${numero(registro.km)} km` : ''];
  const peso = pesoMaisAlto(registro);
  return [peso ? `${numero(peso)} kg` : `${numero(registro.total)} reps`, (registro.reps || []).join(' ')];
}

function linha(registro, anterior) {
  const [destaque, resto] = feito(registro);
  return html`<li><button data-a="abre-registro" data-l="${registro.id}"><span><span class="quando">${diaEMes(registro.ts)}</span><b>${destaque}</b></span><span>${resto}${quanto(anterior ? diferenca(registro, anterior).parte : null, ehLeve(registro))}</span></button></li>`;
}

/** Do mais novo para o mais velho. Sem tocar em Ver todos, só os três últimos treinos. */
function lista(registros, todos) {
  const treinos = separaPorTreino(registros), aVista = new Set((todos ? treinos : treinos.slice(-ULTIMOS)).flat());
  const linhas = registros.map((registro) => (aVista.has(registro) ? linha(registro, registroAnterior(registros, registro)) : '')).reverse();
  return html`<ul class="cartao ultimos entra">${linhas}</ul>
    ${aVista.size < registros.length ? botaoLiso('ver-todos', 'Ver todos', { classe: ' entra' }) : ''}`;
}

function fala(registros, doGrafico) {
  if (!registros.length) return balao('Ainda não tem nada anotado aqui. Faz uma vez e aparece.');
  const subiu = doGrafico && quantoSubiu(doGrafico);
  return subiu ? balao(`Subiu ${numero(subiu.quilos)} kg ${emQuantoTempo(subiu.dias)}!`) : '';
}

export function desenha({ caderno, tela }) {
  const treino = treinoDe(caderno, tela.wid), exercicio = exercicioDe(caderno, tela.wid, tela.eid), tecnica = tecnicaDe(exercicio);
  const registros = registrosDoExercicio(caderno, exercicio.id), todosOsPontos = pontosDoGrafico(registros, tecnica.mode === 'time');
  const doGrafico = todosOsPontos.pontos.length > 1 ? todosOsPontos : null, quantos = `${tecnica.nome} · ${plural(registros.length, 'registro', 'registros')}`;
  return html`<section class="tela historico">
    ${topo({ volta: 'abre-treino', texto: nomeEmPartes(treino).titulo, dados: html` data-w="${treino.id}"` })}
    <div class="entra"><h1>${exercicio.name || 'Exercício'}</h1>${doGrafico ? html`<p>${MEDIDAS[doGrafico.medida].titulo}</p>` : ''}</div>
    ${doGrafico ? grafico(doGrafico) : ''}
    ${fala(registros, doGrafico)}
    <div class="titulo-dos-ultimos"><div class="entra">${registros.length ? html`<h2>Seus últimos treinos</h2>` : ''}<p>${quantos}</p></div>${JOIA}</div>
    ${registros.length ? lista(registros, tela.todos) : ''}
    <div class="empurra entra">${botaoGrande('faz-exercicio', 'Fazer agora', { dados: html` data-e="${exercicio.id}"` })}</div>
  </section>`;
}
