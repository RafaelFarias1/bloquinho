// A folha que pergunta por que o treino ficou abaixo do normal.
import { MOTIVOS } from '../../nucleo/atividades.js';
import { maiuscula } from '../../nucleo/palavras.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { folhaDoKilo } from '../../pecas/folha-do-kilo.js';
import { html } from '../../pecas/html.js';
import { EMBALA_ESPIANDO } from '../../pecas/kilo/embala.js';
import { opcao } from '../../pecas/opcao.js';

export function desenha({ folha }) {
  const motivo = ([chave, nome]) => opcao('marca-motivo', maiuscula(nome), folha.motivos.includes(chave), { dados: html` data-k="${chave}"` });
  return folhaDoKilo({
    titulo: 'O que rolou hoje?', fecha: 'fecha-folha', kilo: EMBALA_ESPIANDO, cheia: true, conteudo: html`<p>Marca um ou mais.</p>
      <div class="marcaveis" role="group" aria-label="Motivos">${MOTIVOS.map(motivo)}</div>
      <input id="nota-do-motivo" class="campo" data-in="nota-do-motivo" value="${folha.nota}" placeholder="Quer contar mais?" autocomplete="off" maxlength="200" aria-label="Quer contar mais?">
      ${botaoGrande('anota-motivo', 'Anotar')}
      ${botaoLiso('fecha-folha', 'Agora não')}`,
  });
}
