// Montar o treino: o nome e os exercícios, um aberto por vez.
import { nomeEmPartes, treinoDe } from '../../nucleo/treinos.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { planoCurto } from '../../pecas/plano-curto.js';
import { topo } from '../../pecas/topo.js';
import { exercicioAberto } from './aberto.js';
import { setas } from './setas.js';

const fechado = (caderno, exercicio, lugar) => html`<li class="cartao no-treino entra">
      <button class="exercicio-nome" data-a="abre-exercicio" data-e="${exercicio.id}" aria-expanded="false"><b>${exercicio.name || 'Exercício sem nome'}</b><span>${planoCurto(caderno, exercicio)}</span></button>${setas(exercicio, lugar)}
    </li>`;

/** tela.aberto é o exercício que a pessoa abriu. Antes de tocar em algum, é o primeiro. */
export function desenha({ caderno, tela }) {
  const treino = treinoDe(caderno, tela.wid), { exercises } = treino, daVez = exercises.find(({ id }) => id === tela.aberto) || exercises[0];
  const cartao = (exercicio, i) => {
    const lugar = { primeiro: i === 0, ultimo: i === exercises.length - 1 };
    return exercicio === daVez ? exercicioAberto(exercicio, lugar, tela.escolhendoTecnica) : fechado(caderno, exercicio, lugar);
  };
  return html`<section class="tela">
    ${topo({ volta: 'edicao-pronta', texto: treino.name.trim() ? nomeEmPartes(treino).titulo : 'Voltar', lado: botaoLiso('apaga-treino', 'Apagar treino', { classe: ' liso--topo' }) })}
    <input id="wname" class="campo campo--titulo entra" data-in="nome-do-treino" value="${treino.name}" placeholder="Nome do treino" autocomplete="off" aria-label="Nome do treino">
    <ol class="exercicios" aria-label="Exercícios">${exercises.map(cartao)}</ol>
    <div class="fim-da-edicao empurra entra">${botaoLiso('novo-exercicio', html`${ICONE.poe}Exercício`)}${botaoGrande('edicao-pronta', 'Pronto')}</div>
  </section>`;
}
