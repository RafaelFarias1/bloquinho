// A semana inteira: uma linha para cada assunto ligado e uma para cada hábito, com uma bolinha por dia. Tocar num dia abre ele logo abaixo.
import { assuntosLigados, destaqueDaSemana, separaPorDia } from '../../nucleo/assuntos.js';
import { diasDaSemana, domingoDe } from '../../nucleo/calendario.js';
import { DIAS_DA_SEMANA, dataDaChave, diaEMes, porExtenso } from '../../nucleo/datas.js';
import { habitosDaSemana } from '../../nucleo/habitos.js';
import { lista, minuscula, plural } from '../../nucleo/palavras.js';
import { balao } from '../../pecas/balao.js';
import { botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { ACENA } from '../../pecas/kilo/acena.js';
import { JOIA } from '../../pecas/kilo/joia.js';
import { ORGULHO } from '../../pecas/kilo/orgulho.js';
import { alto } from './alto.js';
import { oDia } from './dia.js';

function fala({ assunto, dias, recorde }, semana, hoje) {
  if (dias) return `${plural(dias, 'dia', 'dias')} de ${minuscula(assunto.nome)}.${recorde ? ' É recorde!' : ''}`;
  if (semana[0] > hoje) return 'Essa semana ainda vai chegar.';
  return semana.at(-1) < hoje ? 'Essa passou de leve. Tudo bem!' : 'Semana novinha. Vem comigo!';
}

function pose({ dias, recorde }) {
  if (recorde) return ORGULHO;
  return dias ? JOIA : ACENA;
}

/** estados tem um por dia: 'cheia', 'apagada' ou null, que deixa só o espaço. As cheias carimbam em ordem. */
const linha = ({ nome, cor, estados }, l) => html`<div class="linha-da-semana assunto--${cor}"><b>${nome}</b>${estados.map((estado, i) =>
  html`<i class="${estado ? `is-${estado}` : ''}"${estado === 'cheia' ? html` style="animation-delay:${(0.3 + l * 0.05 + i * 0.06).toFixed(2)}s"` : ''}></i>`)}</div>`;

const DO_HABITO = { feito: 'cheia', faltou: 'apagada' };
function linhasDa(separado, semana, hoje) {
  const chegou = (estado, i) => (semana[i] > hoje ? null : estado);
  return [
    ...assuntosLigados(separado.caderno).map(({ id, nome, encheu }) => ({ nome, cor: id, estados: semana.map((dia) => (encheu(separado, dia) ? 'cheia' : 'apagada')).map(chegou) })),
    ...habitosDaSemana(separado.caderno, semana).map(({ nome, dias }) => ({ nome, cor: 'habito', estados: dias.map((dia) => DO_HABITO[dia] ?? null).map(chegou) })),
  ];
}

/** O botão de cada dia ocupa a coluna inteira. Quem ouve a tela sabe por ele o que encheu. */
function botaoDoDia(dia, i, { hoje, escolhido, linhas }) {
  const cheias = linhas.filter(({ estados }) => estados[i] === 'cheia').map(({ nome }) => nome), feito = cheias.length ? `: ${lista(cheias)}` : '';
  return html`<button class="dia-da-semana${dia === hoje ? ' is-hoje' : ''}" data-a="escolhe-dia" data-d="${dia}" aria-pressed="${dia === escolhido}" aria-label="${porExtenso(dataDaChave(dia))}${feito}"><span>${DIAS_DA_SEMANA[i]}</span></button>`;
}

export function desenhaSemana({ caderno, tela, agora, hoje, recado }) {
  const separado = separaPorDia(caderno), estaSemana = domingoDe(agora), domingo = tela.semana || estaSemana, semana = diasDaSemana(domingo);
  const destaque = destaqueDaSemana(separado, semana), linhas = linhasDa(separado, semana, hoje), [de, ate] = [semana[0], semana.at(-1)].map((dia) => diaEMes(dataDaChave(dia)));
  return html`<section class="tela tela--semana">
    ${alto({ acao: 'muda-semana', titulo: domingo === estaSemana ? 'Sua semana' : `${de} a ${ate}`, comprido: domingo !== estaSemana, antes: 'Semana anterior', depois: 'Próxima semana' })}
    ${balao(fala(destaque, semana, hoje))}${pose(destaque)}
    <div class="cartao quadro-da-semana entra">
      <div class="dias-da-semana" role="group" aria-label="Dias da semana">${semana.map((dia, i) => botaoDoDia(dia, i, { hoje, escolhido: tela.dia, linhas }))}</div>
      ${linhas.map(linha)}
    </div>
    ${tela.dia ? oDia(tela.dia, { separado, hoje, agora }) : ''}
    ${recado}
    ${botaoLiso('abre-mes', 'Ver o mês inteiro', { classe: ' entra' })}
  </section>`;
}
