// O tempo da atividade e o botão de anotar, na tela dela e na ficha do jiu-jitsu.
import { numero } from '../../nucleo/numeros.js';
import { botaoGrande } from '../../pecas/botoes.js';
import { contador } from '../../pecas/contador.js';
import { html } from '../../pecas/html.js';

/** minutos é null nas anotações antigas que não têm tempo. */
export const tempo = ({ minutos }) => contador({
  nome: 'Tempo', acao: 'tempo-da-atividade', valor: html`<output>${minutos == null ? '—' : `${numero(minutos)} min`}</output>`, menos: 'Tirar 5 minutos', mais: 'Pôr 5 minutos',
});

export const anotar = ({ sid }, classe = '') => botaoGrande('anota-atividade', sid ? 'Salvar' : 'Anotar', { classe });
