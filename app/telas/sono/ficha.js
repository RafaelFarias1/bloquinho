// A folha para anotar um sono esquecido ou corrigir um já anotado.
import { chaveDoDia } from '../../nucleo/datas.js';
import { diasDaFicha, horasDaFicha } from '../../nucleo/ficha-do-sono.js';
import { duracao, horaDoRelogio } from '../../nucleo/hora-de-dormir.js';
import { minutosDe } from '../../nucleo/sono.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { comoAcordou } from '../../pecas/como-acordou.js';
import { folhaDoKilo } from '../../pecas/folha-do-kilo.js';
import { html } from '../../pecas/html.js';
import { BOCEJA_ESPIANDO } from '../../pecas/kilo/boceja.js';
import { opcao } from '../../pecas/opcao.js';
import { nomeDoDia } from './lista.js';

const campo = (nome, rotulo, valor) => html`<label class="hora-do-sono"><span class="rotulo">${rotulo}</span><input id="${nome}" class="campo" type="time" data-in="${nome}" value="${valor}"></label>`;

const dias = (folha, agora) => html`<div><p class="rotulo" id="dia-do-sono">Em que dia você acordou?</p>
      <div class="marcaveis" role="radiogroup" aria-labelledby="dia-do-sono">${diasDaFicha(agora).map((dia) => opcao('dia-do-sono', nomeDoDia(dia, agora), folha.dia === dia, { dados: html` data-d="${dia}"`, uma: true }))}</div></div>`;

/** O total, assim que as duas horas dão um sono. O que ainda falta só se diz quando a pessoa toca em anotar, e o que não pode, na hora. */
export function resultado(folha, sono, agora) {
  const { deitou, acordou, erro } = horasDaFicha(folha, sono, agora), preencheu = folha.deitou && folha.acordou && (folha.dia || sono);
  if (erro) return preencheu || folha.erro ? html`<b class="nao-deu">${erro}</b>` : '';
  if (!acordou) return '';
  const de = chaveDoDia(deitou), ate = chaveDoDia(acordou), dia = (qual) => nomeDoDia(qual, agora).toLowerCase();
  return html`<b>${duracao(minutosDe([{ deitou, acordou }]))} de sono</b><span>${de === ate ? `${nomeDoDia(ate, agora)}, das ${horaDoRelogio(deitou)} às ${horaDoRelogio(acordou)}` : `Das ${horaDoRelogio(deitou)} (${dia(de)}) às ${horaDoRelogio(acordou)} (${dia(ate)})`}</span>`;
}

/** sono é o que está sendo corrigido, ou null num novo. */
export const desenhaFicha = ({ folha, sono, agora }) => folhaDoKilo({
  titulo: sono ? 'Corrigir o sono' : 'Quando você dormiu?', fecha: 'fecha-folha', kilo: BOCEJA_ESPIANDO, cheia: true, volta: true,
  conteudo: html`${sono ? html`<p>${nomeDoDia(folha.dia ?? chaveDoDia(sono.deitou), agora)}</p>` : dias(folha, agora)}
    <div class="lado-a-lado">${campo('hora-que-deitou', 'Deitei às', folha.deitou)}${campo('hora-que-acordou', 'Acordei às', folha.acordou)}</div>
    <div id="resultado-do-sono" class="resultado-do-sono" role="status">${resultado(folha, sono, agora)}</div>
    ${comoAcordou('marca-como-acordou', folha.como)}
    ${botaoGrande('anota-sono', sono ? 'Salvar' : 'Anotar')}
    ${sono ? botaoLiso('apaga-sono', 'Apagar') : ''}`,
});
