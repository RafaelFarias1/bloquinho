// O botão grande que leva direto ao treino da vez.
import { botaoGrande } from './botoes.js';
import { html } from './html.js';

/** Sem treino, ou com ele vazio, o botão leva a montar um. */
export function treinarAgora(treino, texto, classe = '') {
  if (!treino) return botaoGrande('novo-treino', 'Montar meu treino', { classe });
  const dados = html` data-w="${treino.id}"`;
  return treino.exercises.length ? botaoGrande('comeca-treino', texto, { dados, classe }) : botaoGrande('edita-treino', 'Pôr exercícios', { dados, classe });
}
