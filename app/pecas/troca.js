// Como está a troca com a conta, em palavras.
import { plural } from '../nucleo/palavras.js';
import { html } from './html.js';
import { ICONE } from './icones.js';

function situacaoDaTroca({ situacao, faltando }) {
  if (situacao === 'subindo') return 'Salvando na sua conta…';
  if (situacao === 'erro') return 'Não deu pra salvar na nuvem agora. Tento de novo sozinho.';
  if (situacao !== 'semInternet') return 'Tudo salvo na sua conta.';
  if (!faltando) return 'Sem internet agora. Tá tudo guardado no aparelho.';
  return `Sem internet: ${plural(faltando, 'alteração esperando', 'alterações esperando')} pra subir. Tá tudo guardado no aparelho.`;
}

/** Com o visto só quando está tudo salvo. */
export const linhaDaTroca = (troca) => html`${troca.situacao === 'ok' ? ICONE.feito : ''}<span>${situacaoDaTroca(troca)}</span>`;
