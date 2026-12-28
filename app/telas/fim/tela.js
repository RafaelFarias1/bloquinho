// O fim do treino: festa se progrediu, apoio num dia fraco e uma tela calma no resto.
import { comparaRodada, resultadoDe } from '../../nucleo/comparacao.js';
import { diaEMes } from '../../nucleo/datas.js';
import { porcento } from '../../nucleo/numeros.js';
import { ehRodadaLeve, estaCompleta, exerciciosFeitos, rodadaDe } from '../../nucleo/rodadas.js';
import { treinoDe } from '../../nucleo/treinos.js';
import { balao } from '../../pecas/balao.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { EMBALA } from '../../pecas/kilo/embala.js';
import { JOIA } from '../../pecas/kilo/joia.js';
import { PULA } from '../../pecas/kilo/pula.js';
import { botaoDoMotivo, oQueRolou } from '../../pecas/motivo.js';
import { cartaoDasCargas } from './cargas.js';
import { CONFETE } from './confete.js';

const placar = (numero, frase) => html`<div class="placar entra"><b${numero.length > 8 ? html` class="placar-frase"` : ''}>${numero}</b><p>${frase}</p></div>`;

const forte = ({ parte }) => html`${CONFETE}${PULA}
    <div class="placar entra"><b class="subiu" id="subiu" data-parte="${parte}">${porcento(parte)}</b><p>Você ficou mais forte!</p></div>`;

const leve = html`${balao('Mandou bem! Semana leve também conta.')}${JOIA}${placar('Treino feito!', 'Leve, como combinado')}`;

function calmo({ parte, quandoAntes }) {
  const primeiro = parte == null;
  return html`${balao(primeiro ? 'Mandou bem! Na próxima vez eu comparo com este.' : 'Mandou bem! Na próxima, tenta 1 rep a mais.')}${JOIA}
    ${placar('Treino feito!', primeiro ? 'Seu primeiro registro dele' : `Igual ao treino de ${diaEMes(quandoAntes)}`)}`;
}

/** O alto da tela. O treino leve é sempre calmo: sem porcentagem e sem motivo. */
function comoFoi(caderno, treino, rodada, comparacao) {
  if (ehRodadaLeve(caderno, rodada.id)) return leve;
  const resultado = resultadoDe(caderno, rodada);
  if (resultado === 'down') return fraco(caderno, treino, rodada, comparacao);
  return resultado === 'up' ? forte(comparacao) : calmo(comparacao);
}

/** O que rolou, se a pessoa já contou. */
function motivo(rodada) {
  const contado = oQueRolou(rodada);
  return html`${contado ? html`<p class="cartao motivo-contado entra">${contado}</p>` : ''}${botaoDoMotivo(rodada)}`;
}

function fraco(caderno, treino, rodada, { parte, quandoAntes }) {
  const inteiro = estaCompleta(caderno, treino, rodada);
  let quanto = placar(`${exerciciosFeitos(caderno, rodada.id)} de ${treino.exercises.length}`, 'exercícios feitos');
  if (inteiro) quanto = parte < 0 ? placar(`${porcento(parte).slice(1)} menos`, `que no treino de ${diaEMes(quandoAntes)}`) : placar('Treino feito!', 'num dia mais leve');
  return html`${balao('Tem dia que é assim. Você veio, e isso conta.')}${EMBALA}${quanto}`;
}

export function desenha({ caderno, tela }) {
  const treino = treinoDe(caderno, tela.wid), rodada = rodadaDe(caderno, tela.sid), comparacao = comparaRodada(caderno, treino, rodada);
  const ehFraco = resultadoDe(caderno, rodada) === 'down';
  return html`<section class="tela tela--fim">
    ${comoFoi(caderno, treino, rodada, comparacao)}
    ${cartaoDasCargas(comparacao.linhas.map(({ agora }) => agora), ehFraco)}
    <div class="empurra pilha">
      ${ehFraco ? motivo(rodada) : ''}
      ${botaoLiso('abre-series', 'Ver série por série', { dados: html` data-s="${rodada.id}"`, classe: ' entra' })}
      ${botaoGrande('fecha-resultado', tela.voltaPara ? 'Voltar' : 'Fechar o treino', { dados: html` data-volta`, classe: ' entra' })}
    </div>
  </section>`;
}
