// O Kilo dá oi a quem ainda não montou treino, e a espera pelos treinos de quem acabou de entrar.
import { balao } from '../../pecas/balao.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { ACENA } from '../../pecas/kilo/acena.js';
import { DESCANSA } from '../../pecas/kilo/descansa.js';
import { fileira } from './fileira.js';

const PASSOS = ['Você monta o treino.', 'Eu conto a série e o descanso.', 'No fim, eu digo se o peso sobe.'];
const passo = (texto, i) => html`<li class="cartao entra"><b>${i + 1}</b>${texto}</li>`;
const MONTAR = botaoGrande('novo-treino', 'Montar meu treino', { classe: ' botao--alto entra' });

export function primeiroDia({ caderno, agora }) {
  const exemplo = caderno.workouts.find(({ example }) => example);
  return html`<section class="tela primeiro-dia">
    ${balao('Oi! Eu sou o Kilo.')}${ACENA}
    <h1 class="entra">Vou treinar com você.</h1>
    <ol>${PASSOS.map(passo)}</ol>
    ${MONTAR}
    ${fileira({ caderno, agora })}
    ${exemplo ? botaoLiso('abre-treino', 'Ver o treino de exemplo', { dados: html` data-w="${exemplo.id}"`, classe: ' entra' }) : ''}
  </section>`;
}

/** Os treinos da conta ainda não chegaram: sem isto, quem já treina veria a tela de primeiro dia. A busca pode demorar, então já dá para montar um treino e anotar a água. */
export const espera = ({ caderno, chegada, agora }) => html`<section class="tela espera">
    ${balao(chegada === 'buscando' ? 'Buscando seus treinos…' : 'Sem internet. Seus treinos aparecem quando conectar.')}${DESCANSA}
    ${MONTAR}
    ${fileira({ caderno, agora })}
  </section>`;
