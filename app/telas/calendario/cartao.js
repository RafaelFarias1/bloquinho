// O cartão de um treino ou de outra atividade no dia escolhido.
import { resumoDaAtividade } from '../../nucleo/atividades.js';
import { comparaRodada, resultadoDe } from '../../nucleo/comparacao.js';
import { hora } from '../../nucleo/datas.js';
import { numero } from '../../nucleo/numeros.js';
import { lista, minuscula, plural } from '../../nucleo/palavras.js';
import { resumoDoRegistro } from '../../nucleo/progresso.js';
import { ehAvulsa, ehRodadaLeve, exerciciosFeitos, registrosDaRodada, ultimosPorExercicio } from '../../nucleo/rodadas.js';
import { nomeEmPartes, treinoDe } from '../../nucleo/treinos.js';
import { botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { EMBALA } from '../../pecas/kilo/embala.js';
import { GINGA } from '../../pecas/kilo/ginga.js';
import { JOIA } from '../../pecas/kilo/joia.js';
import { botaoDoMotivo, oQueRolou } from '../../pecas/motivo.js';
import { quanto } from '../../pecas/quanto.js';

/** "De kimono, 5 rolas. Encaixei triângulo e raspagem." */
function resumoDoJiu({ kimono, rolas, golpes = [] }) {
  const encaixou = golpes.length ? ` Encaixei ${lista(golpes.map(minuscula))}.` : '';
  return `${kimono === false ? 'Sem kimono' : 'De kimono'}, ${rolas ? plural(rolas, 'rola', 'rolas') : 'nenhum rola'}.${encaixou}`;
}

const pe = (botoes, kilo) => html`<div class="pe-da-anotacao"><div>${botoes}</div>${kilo}</div>`;

function atividade(rodada, comKilo) {
  const ficha = rodada.details?.tipo === 'bjj' ? rodada.details : null, resumo = ficha ? resumoDoJiu(ficha) : resumoDaAtividade(rodada), dados = html` data-s="${rodada.id}"`;
  return html`<article class="cartao anotacao entra">
      <h3 class="linha"><span>${rodada.name || 'Atividade'}</span><b>${rodada.minutes ? `${numero(rodada.minutes)} min` : ''}</b></h3>
      ${resumo ? html`<p>${resumo}</p>` : ''}
      ${rodada.note ? html`<p>${ficha ? html`<b>O que aprendi:</b> ` : ''}${rodada.note}</p>` : ''}
      ${pe(html`${botaoLiso('corrige-atividade', html`${ICONE.edita}Corrigir`, { dados })}${botaoLiso('apaga-atividade', 'Apagar', { dados })}`, comKilo ? (ficha ? GINGA : JOIA) : '')}
    </article>`;
}

function doTreino(caderno, rodada, comKilo) {
  const treino = treinoDe(caderno, rodada.wid), comparacao = treino ? comparaRodada(caderno, treino, rodada) : null;
  const feitos = exerciciosFeitos(caderno, rodada.id), registros = ultimosPorExercicio(registrosDaRodada(caderno, rodada.id)), rolou = oQueRolou(rodada);
  const quantos = treino ? `${feitos} de ${treino.exercises.length} exercícios` : plural(feitos, 'exercício', 'exercícios');
  const leve = ehRodadaLeve(caderno, rodada.id), { titulo } = nomeEmPartes({ name: treino?.name || rodada.name || 'Treino' });
  const botoes = html`${rodada.below ? botaoDoMotivo(rodada) : ''}${treino ? botaoLiso('abre-treino', html`Abrir o treino${ICONE.segue}`, { dados: html` data-w="${treino.id}"` }) : ''}`;
  return html`<article class="cartao anotacao entra">
      <h3 class="linha"><span>${titulo}</span>${leve || comparacao?.parte != null ? quanto(comparacao?.parte, leve) : ''}</h3>
      <p>Às ${hora(rodada.startedAt)}, ${quantos}${rodada.closedAt ? '' : ', em andamento'}.</p>
      <ul>${registros.map((registro) => html`<li><b>${registro.name || 'Exercício'}</b><span>${resumoDoRegistro(registro, true)}</span></li>`)}</ul>
      ${rolou ? html`<p>${rolou}</p>` : ''}
      ${pe(botoes, comKilo ? (resultadoDe(caderno, rodada) === 'down' ? EMBALA : JOIA) : '')}
    </article>`;
}

/** comKilo: ele fica só no último cartão do dia. */
export const cartaoDaRodada = (caderno, rodada, comKilo) => (ehAvulsa(rodada) ? atividade(rodada, comKilo) : doTreino(caderno, rodada, comKilo));
