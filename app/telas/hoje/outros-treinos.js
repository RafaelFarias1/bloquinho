// O caminho para um treino, os que não estão em destaque e os botões do fim da tela.
import { botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { treinosNaOrdem } from '../../nucleo/destaque.js';
import { nomeEmPartes } from '../../nucleo/treinos.js';

const EXEMPLO = html`<span class="etiqueta">exemplo</span>`;

export const nomeComEtiqueta = (treino) => html`${nomeEmPartes(treino).titulo}${treino.example ? EXEMPLO : ''}`;

/** Um botão só, que abre a lista do treino. */
export const caminhoDoTreino = (titulo, treino) => (treino ? html`<div class="proximo entra"><h2>${titulo}</h2>${botaoLiso('abre-treino', html`<span>${nomeComEtiqueta(treino)}</span>${ICONE.segue}`, { dados: html` data-w="${treino.id}"`, classe: ' liso--largo' })}</div>` : '');

export function outrosTreinos(caderno, destaque) {
  const outros = treinosNaOrdem(caderno).filter((treino) => treino !== destaque);
  if (!outros.length) return '';
  return html`<div class="outros entra" role="group" aria-label="Outros treinos">${outros.map((treino) => botaoLiso('abre-treino', nomeComEtiqueta(treino), { dados: html` data-w="${treino.id}"` }))}</div>`;
}

export const FIM_DA_TELA = html`<div class="fim-da-tela entra">${botaoLiso('novo-treino', 'Novo treino')}${botaoLiso('abre-tecnicas', 'Entender as técnicas')}</div>`;
