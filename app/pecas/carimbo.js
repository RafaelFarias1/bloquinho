// Carimbo datador: dia e mês, cada um torto do seu jeito.
import { idadeDaTinta } from '../nucleo/datas.js';
import { html } from './html.js';
import { torto } from './sorteio.js';

const MESES = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];

export function carimbo(quando, chave, agora, classe = '') {
  const data = new Date(quando);
  return html`<span class="dstamp${classe}" style="${torto(chave, 1, idadeDaTinta(data.getTime(), agora))}" aria-hidden="true"><b>${data.getDate()}</b><small>${MESES[data.getMonth()]}</small></span>`;
}
