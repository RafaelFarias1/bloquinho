// A fileira de cuidados, embaixo do treino: a água, a comida e o sono, se estão ligados, e "Mais", para outra atividade. Logo abaixo dela vêm os hábitos de hoje.
import { aguaDoDia, aguaLigada } from '../../nucleo/agua.js';
import { comidaDoDia, comidaLigada } from '../../nucleo/comida.js';
import { chaveDoDia } from '../../nucleo/datas.js';
import { duracao, sonoLigado } from '../../nucleo/hora-de-dormir.js';
import { sonoDoDia } from '../../nucleo/sono.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { osHabitos } from './habitos.js';

/** O comprimento do anel inteiro, de raio 25. */
const VOLTA = 157.1;

/** parte vai de 0 a 1. No zero o anel fica só com o trilho: a ponta redonda apareceria. */
const anel = (parte) => html`<svg viewBox="0 0 58 58" aria-hidden="true"><circle class="trilho" cx="29" cy="29" r="25"/>${parte ? html`<circle class="quanto-foi" cx="29" cy="29" r="25" stroke-dasharray="${(VOLTA * parte).toFixed(1)} 166.1" transform="rotate(-90 29 29)"/>` : ''}</svg>`;

const cuidado = ({ acao, cor = '', dados = '', parte = 0, icone, nome, situacao }) => html`<button class="cuidado-do-dia${cor}" data-a="${acao}"${dados}><span class="anel-do-dia">${anel(parte)}${icone}</span>${nome}<b>${situacao}</b></button>`;

export function fileira({ caderno, agora }) {
  const hoje = chaveDoDia(agora), { copos, meta, parte } = aguaDoDia(caderno, hoje), comida = comidaDoDia(caderno, hoje), sono = sonoDoDia(caderno, hoje);
  return html`<div class="fileira entra" role="group" aria-label="Seu dia">
      ${aguaLigada(caderno) ? cuidado({ acao: 'abre-agua', parte, icone: ICONE.gota, nome: 'Água', situacao: `${copos} de ${meta}` }) : ''}
      ${comidaLigada(caderno) ? cuidado({ acao: 'abre-comida', cor: ' cuidado-do-dia--comida', parte: comida.parte, icone: ICONE.comida, nome: 'Comida', situacao: `${comida.anotadas} de ${comida.total}` }) : ''}
      ${sonoLigado(caderno) ? cuidado({ acao: 'abre-sono', cor: ' cuidado-do-dia--sono', parte: sono.parte, icone: ICONE.lua, nome: 'Sono', situacao: sono.anotou ? duracao(sono.minutos) : '0 h' }) : ''}
      ${cuidado({ acao: 'nova-atividade', dados: html` data-d="${hoje}"`, icone: ICONE.poe, nome: 'Mais', situacao: 'Fiz algo' })}
    </div>
    ${osHabitos({ caderno, agora })}`;
}
