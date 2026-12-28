// A folha com cada série do treino, comparada com a da vez passada.
import { comparaRodada } from '../../nucleo/comparacao.js';
import { diaEMes } from '../../nucleo/datas.js';
import { resumoDoRegistro } from '../../nucleo/progresso.js';
import { rodadaDe } from '../../nucleo/rodadas.js';
import { ehLeve } from '../../nucleo/tecnicas.js';
import { treinoDe } from '../../nucleo/treinos.js';
import { botaoGrande } from '../../pecas/botoes.js';
import { seriesFeitas } from '../../pecas/feitas.js';
import { folhaDoKilo } from '../../pecas/folha-do-kilo.js';
import { html } from '../../pecas/html.js';
import { APONTA_ESPIANDO } from '../../pecas/kilo/aponta.js';
import { quanto } from '../../pecas/quanto.js';

const exercicio = ({ agora, antes, mudou }) => html`<div class="poco"><h3 class="linha"><span>${agora.name || 'Exercício'}</span>${quanto(mudou?.parte, ehLeve(agora))}</h3>
    ${seriesFeitas(agora)}
    ${antes ? html`<p class="antes">Em ${diaEMes(antes.ts)}: ${resumoDoRegistro(antes, true)}</p>` : ''}</div>`;

export function desenha({ caderno, folha }) {
  const rodada = rodadaDe(caderno, folha.sid), { linhas } = comparaRodada(caderno, treinoDe(caderno, rodada.wid), rodada);
  return folhaDoKilo({ titulo: 'Série por série', fecha: 'fecha-folha', kilo: APONTA_ESPIANDO, conteudo: html`${linhas.map(exercicio)}${botaoGrande('fecha-folha', 'Fechar')}` });
}
