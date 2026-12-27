// A lista do treino: os exercícios, o que já foi feito e o botão de começar.
import { diaEMes } from '../../nucleo/datas.js';
import { numero } from '../../nucleo/numeros.js';
import { planoDeHoje } from '../../nucleo/plano.js';
import { resumoDoRegistro } from '../../nucleo/progresso.js';
import { proximoExercicio, registrosDaRodada, rodadaAberta, rodadasDoTreino } from '../../nucleo/rodadas.js';
import { configuracao, resumoCurto } from '../../nucleo/tecnicas.js';
import { nomeEmPartes, treinoDe } from '../../nucleo/treinos.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { APONTA } from '../../pecas/kilo/aponta.js';
import { topo } from '../../pecas/topo.js';

function subtitulo(treino, { aberta, feitos, ultima }) {
  const { rotulo } = nomeEmPartes(treino), comeco = rotulo ? `${rotulo}. ` : '';
  if (aberta) return `${comeco}${feitos.size} de ${treino.exercises.length} feitos.`;
  return ultima ? `${comeco}O último foi em ${diaEMes(ultima.startedAt)}.` : `${comeco}Ainda não feito.`;
}

function detalhe(caderno, exercicio, registro) {
  if (registro) return html`Feito: <b>${resumoDoRegistro(registro)}</b>`;
  const { carga } = planoDeHoje(caderno, exercicio);
  return html`${resumoCurto(configuracao(exercicio))}${carga ? html`, <b>${numero(carga)} kg</b>` : ''}`;
}

function exercicioDaLista(caderno, exercicio, { feitos, proximo }) {
  const registro = feitos.get(exercicio.id), daVez = feitos.size > 0 && proximo === exercicio;
  return html`<li class="cartao exercicio entra${registro ? ' is-feito' : ''}${daVez ? ' is-da-vez' : ''}">
      <button class="exercicio-nome" data-a="faz-exercicio" data-e="${exercicio.id}"><b>${exercicio.name || 'Exercício sem nome'}</b><span>${detalhe(caderno, exercicio, registro)}</span></button>
      ${registro ? html`<span class="visto" role="img" aria-label="feito">${ICONE.feito}</span>` : ''}
      <button class="redondo redondo--fundo" data-a="historico" data-e="${exercicio.id}" aria-label="Histórico de ${exercicio.name || 'exercício'}">${ICONE.grafico}</button>
    </li>`;
}

/** Tudo o que a tela precisa saber: a rodada aberta com o que já foi feito nela e a última encerrada. */
function situacao(caderno, treino) {
  const aberta = rodadaAberta(caderno, treino.id), registros = aberta ? registrosDaRodada(caderno, aberta.id) : [];
  return {
    aberta, feitos: new Map(registros.map((registro) => [registro.eid, registro])),
    proximo: proximoExercicio(caderno, treino, aberta), ultima: rodadasDoTreino(caderno, treino.id).filter(({ closedAt }) => closedAt).at(-1),
  };
}

export function desenha({ caderno, tela }) {
  const treino = treinoDe(caderno, tela.wid), vez = situacao(caderno, treino), { aberta, feitos, ultima } = vez, dados = html` data-w="${treino.id}"`;
  return html`<section class="tela">
    ${topo({ volta: 'volta-para-hoje', texto: 'Hoje', lado: botaoLiso('edita-treino', html`${ICONE.edita}Editar`, { dados, classe: ' liso--topo' }) })}
    <div class="titulo entra"><h1>${nomeEmPartes(treino).titulo}${treino.example ? html`<span class="etiqueta">exemplo</span>` : ''}</h1><p>${subtitulo(treino, vez)}</p></div>
    ${treino.exercises.length ? html`<ol class="exercicios">${treino.exercises.map((exercicio) => exercicioDaLista(caderno, exercicio, vez))}</ol>` : html`<p class="cartao entra">Esse treino tá vazio.</p>`}
    <div class="pe-da-lista empurra"><div>
      ${ultima ? botaoLiso('ver-resultado', `Resultado de ${diaEMes(ultima.startedAt)}`, { dados: html` data-s="${ultima.id}" data-v="treino"` }) : ''}
      ${feitos.size ? botaoLiso('encerra-treino', 'Encerrar o treino por aqui') : ''}
    </div>${APONTA}</div>
    ${treino.exercises.length ? botaoGrande('comeca-treino', aberta ? 'Continuar' : 'Começar', { dados, classe: ' botao--alto entra' }) : botaoGrande('edita-treino', 'Pôr exercícios', { dados, classe: ' botao--alto entra' })}
  </section>`;
}
