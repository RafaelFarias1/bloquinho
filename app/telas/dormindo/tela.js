// Enquanto a pessoa dorme, a hora de acordar e o Kilo na cama. Se ela não tocou em "Acordei!" e passou da hora, a pergunta.
import { chaveDoDia, dataDaChave, diaDaSemana } from '../../nucleo/datas.js';
import { diasDeAcordar, precisaDoDia } from '../../nucleo/ficha-do-sono.js';
import { horaDoRelogio } from '../../nucleo/hora-de-dormir.js';
import { sonosAbertos } from '../../nucleo/sono.js';
import { maiuscula } from '../../nucleo/palavras.js';
import { AVISO_DO_ALARME } from '../../pecas/aviso-do-alarme.js';
import { balao } from '../../pecas/balao.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { BOCEJA } from '../../pecas/kilo/boceja.js';
import { NA_CAMA } from '../../pecas/kilo/na-cama.js';
import { opcao } from '../../pecas/opcao.js';

export function desenhaDormindo({ caderno, agora }) {
  const [{ ate }] = sonosAbertos(caderno, agora);
  return html`<section class="tela tela--dormindo">
    <div class="hora-grande entra"><p>Acordar às</p><h1>${horaDoRelogio(ate)}</h1>${AVISO_DO_ALARME}</div>
    ${NA_CAMA}
    <p class="pode-apagar entra">Pode apagar a tela.<br>Eu conto o tempo.</p>
    <div class="entra">${botaoGrande('acordei', 'Acordei!', { classe: ' botao--alto' })}</div>
    ${botaoLiso('nao-vou-dormir', 'Ainda não vou dormir', { classe: ' entra' })}
  </section>`;
}

const nomeDoDia = (dia) => maiuscula(diaDaSemana(dataDaChave(dia)));

/** tela é { dia, escrita, erro }: o que a pessoa já respondeu, sem nada preenchido pelo app. Depois de 24 horas ela diz também o dia. */
export function desenhaPergunta({ caderno, tela, agora }) {
  const [sono] = sonosAbertos(caderno, agora), comDia = precisaDoDia(sono, agora);
  return html`<section class="tela tela--que-horas">
    ${balao('Já acordou?')}${BOCEJA}
    <h1 class="pergunta entra">A que horas você acordou?</h1>
    <p class="quando-deitou entra">Você deitou às ${horaDoRelogio(sono.deitou)}, ${diaDaSemana(dataDaChave(chaveDoDia(sono.deitou)))}.</p>
    ${comDia ? '' : html`<div class="entra">${botaoGrande('acordei', 'Acordei agora')}</div>`}
    <div class="cartao escolhe-a-hora entra">
      ${comDia ? html`<div class="marcaveis" role="radiogroup" aria-label="Em que dia você acordou?">${diasDeAcordar(sono).map((dia) => opcao('dia-que-acordou', nomeDoDia(dia), tela.dia === dia, { dados: html` data-d="${dia}"`, uma: true }))}</div>` : ''}
      <label class="hora-do-sono"><span class="rotulo">Acordei às</span><input id="escolhe-a-hora" class="campo" type="time" data-in="escolhe-a-hora" value="${tela.escrita ?? ''}"></label>
      ${tela.erro ? html`<p class="nao-deu" role="alert">${tela.erro}</p>` : ''}
      ${comDia ? botaoGrande('acordei-nessa-hora', 'Foi nessa hora') : botaoLiso('acordei-nessa-hora', 'Foi nessa hora')}
    </div>
    ${botaoLiso('nao-lembro', 'Não lembro', { classe: ' entra' })}
  </section>`;
}
