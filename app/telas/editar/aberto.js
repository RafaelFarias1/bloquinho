// O exercício aberto na edição: nome, técnica, números e o botão de apagar.
import { LIMITES, TECNICAS, tecnicaDe } from '../../nucleo/tecnicas.js';
import { botaoLiso } from '../../pecas/botoes.js';
import { contador } from '../../pecas/contador.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { opcao } from '../../pecas/opcao.js';
import { setas } from './setas.js';

/** O número muda nos botões. Tocar nele deixa escrever. */
function numero(exercicio, campo, nome) {
  const id = `n-${campo}-${exercicio.id}`, dados = html` data-e="${exercicio.id}" data-k="${campo}"`, [menor, maior] = LIMITES[campo];
  return contador({
    nome: html`<label for="${id}">${nome}</label>`, acao: 'anda-numero', dados, menos: `Diminuir ${nome}`, mais: `Aumentar ${nome}`,
    valor: html`<input id="${id}" type="number" inputmode="numeric" min="${menor}" max="${maior}" data-in="numero-do-exercicio"${dados} value="${exercicio[campo]}">`,
  });
}

function escolhaDaFaixa({ id, goal }) {
  const uma = (nome, marcada, valor) => opcao('faixa', nome, marcada, { dados: html` data-e="${id}" data-v="${valor}"`, uma: true });
  return html`<div class="marcaveis" role="radiogroup" aria-label="Repetições">${uma('Reps fixas', !(goal > 0), 0)}${uma('Faixa de reps', goal > 0, 1)}</div>`;
}

/** Os números que cada técnica pede, na ordem da tela. */
function numeros(exercicio) {
  const campo = (qual, nome) => numero(exercicio, qual, nome), descanso = campo('rest', 'Descanso (s)');
  switch (tecnicaDe(exercicio).mode) {
    case 'time': return campo('goal', 'Meta (min)');
    case 'sets': {
      const reps = exercicio.goal > 0 ? [campo('goal', 'Reps, de'), campo('reps', 'Reps, até')] : campo('reps', 'Reps');
      return [campo('blocks', 'Séries'), escolhaDaFaixa(exercicio), reps, descanso];
    }
    case 'fixed': return [campo('blocks', 'Blocos'), campo('reps', 'Reps por bloco'), descanso];
    default: return [campo('blocks', 'Blocos'), campo('goal', 'Meta de reps'), descanso];
  }
}

function tecnica(exercicio, escolhendo) {
  const uma = ([chave, { nome }]) => opcao('tecnica', nome, chave === exercicio.tech, { dados: html` data-e="${exercicio.id}" data-t="${chave}"`, uma: true });
  return html`<button class="liso escolhe-tecnica" data-a="escolhe-tecnica" aria-expanded="${Boolean(escolhendo)}">${tecnicaDe(exercicio).nome}${escolhendo ? ICONE.sobe : ICONE.desce}</button>
      ${escolhendo ? html`<div class="marcaveis" role="radiogroup" aria-label="Técnica">${Object.entries(TECNICAS).map(uma)}</div>` : ''}`;
}

export const exercicioAberto = (exercicio, lugar, escolhendo) => html`<li class="cartao aberto entra">
      <div class="nome-e-setas"><input id="exn-${exercicio.id}" class="campo" data-in="nome-do-exercicio" data-e="${exercicio.id}" value="${exercicio.name}" placeholder="Nome do exercício" autocomplete="off" aria-label="Nome do exercício">${setas(exercicio, lugar)}</div>
      ${tecnica(exercicio, escolhendo)}
      ${numeros(exercicio)}
      ${botaoLiso('apaga-exercicio', 'Apagar exercício', { dados: html` data-e="${exercicio.id}"` })}
    </li>`;
