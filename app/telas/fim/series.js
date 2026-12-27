// A folha com cada série do treino, comparada com a da vez passada.
import { comparaRodada } from '../../nucleo/comparacao.js';
import { diaEMes } from '../../nucleo/datas.js';
import { numero, porcento } from '../../nucleo/numeros.js';
import { direcao, resumoDoRegistro } from '../../nucleo/progresso.js';
import { rodadaDe } from '../../nucleo/rodadas.js';
import { treinoDe } from '../../nucleo/treinos.js';
import { botaoGrande } from '../../pecas/botoes.js';
import { folhaDoKilo } from '../../pecas/folha-do-kilo.js';
import { html } from '../../pecas/html.js';
import { APONTA_ESPIANDO } from '../../pecas/kilo/aponta.js';

function quanto(mudou) {
  if (!mudou) return '1ª vez';
  return direcao(mudou.parte) === 'keep' ? 'igual' : porcento(mudou.parte);
}

/** "10 × 60 kg" por série. Nos blocos a carga é uma só, então basta o resumo. */
const feitas = (registro) => (registro.loads?.length && registro.reps?.length
  ? html`<p class="feitas">${registro.reps.map((reps, i) => html`<span>${reps}${registro.loads[i] ? ` × ${numero(registro.loads[i])} kg` : ' reps'}</span>`)}</p>`
  : html`<p>${resumoDoRegistro(registro, true)}</p>`);

const exercicio = ({ agora, antes, mudou }) => html`<div class="poco"><h3 class="linha"><span>${agora.name || 'Exercício'}</span><span class="quanto quanto--${mudou ? direcao(mudou.parte) : 'keep'}">${quanto(mudou)}</span></h3>
    ${feitas(agora)}
    ${antes ? html`<p class="antes">Em ${diaEMes(antes.ts)}: ${resumoDoRegistro(antes, true)}</p>` : ''}</div>`;

export function desenha({ caderno, folha }) {
  const rodada = rodadaDe(caderno, folha.sid), { linhas } = comparaRodada(caderno, treinoDe(caderno, rodada.wid), rodada);
  return folhaDoKilo({ titulo: 'Série por série', fecha: 'fecha-folha', kilo: APONTA_ESPIANDO, conteudo: html`${linhas.map(exercicio)}${botaoGrande('fecha-folha', 'Fechar')}` });
}
