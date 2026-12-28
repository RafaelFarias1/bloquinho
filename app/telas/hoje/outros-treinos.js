// O treino por fazer, o caminho para um treino, os que não estão em destaque e os botões do fim da tela.
import { botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { treinoEmDestaque, treinosNaOrdem } from '../../nucleo/destaque.js';
import { nomeEmPartes } from '../../nucleo/treinos.js';
import { semana } from './semana.js';

const EXEMPLO = html`<span class="etiqueta">exemplo</span>`;

export const nomeComEtiqueta = (treino) => html`${nomeEmPartes(treino).titulo}${treino.example ? EXEMPLO : ''}`;

/** Um botão só, que abre a lista do treino. recado é uma linha embaixo do título, ou ''. */
export const caminhoDoTreino = (titulo, treino, recado = '') => (treino ? html`<div class="proximo entra"><h2>${titulo}</h2>${recado ? html`<p>${recado}</p>` : ''}${botaoLiso('abre-treino', html`<span>${nomeComEtiqueta(treino)}</span>${ICONE.segue}`, { dados: html` data-w="${treino.id}"`, classe: ' liso--largo' })}</div>` : '');

export function outrosTreinos(caderno, destaque) {
  const outros = treinosNaOrdem(caderno).filter((treino) => treino !== destaque);
  if (!outros.length) return '';
  return html`<div class="outros entra" role="group" aria-label="Outros treinos">${outros.map((treino) => botaoLiso('abre-treino', nomeComEtiqueta(treino), { dados: html` data-w="${treino.id}"` }))}</div>`;
}

export const FIM_DA_TELA = html`<div class="fim-da-tela entra">${botaoLiso('novo-treino', 'Novo treino')}${botaoLiso('abre-tecnicas', 'Entender as técnicas')}</div>`;

/** O treino de hoje e o resto da tela, quando outra coisa vem antes dele: a água, a comida ou a hora de deitar. */
export function treinoPorFazer({ caderno, agora }, recado = '') {
  const treino = treinoEmDestaque(caderno);
  return html`${caminhoDoTreino('O treino de hoje é', treino, recado)}
    ${semana({ caderno, agora })}
    ${outrosTreinos(caderno, treino)}
    ${FIM_DA_TELA}`;
}

/** Para quem ainda não montou nenhum. */
export function verOExemplo({ workouts }) {
  const exemplo = workouts.find(({ example }) => example);
  return exemplo ? botaoLiso('abre-treino', 'Ver o treino de exemplo', { dados: html` data-w="${exemplo.id}"`, classe: ' entra' }) : '';
}
