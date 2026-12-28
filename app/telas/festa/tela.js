// A pessoa bateu os treinos da semana: entra uma anilha na barra da meta. Sem meta, o fogo cresceu ou continua aceso.
import { CRESCE_COM, fogoDe, tamanhoDoFogo } from '../../nucleo/fogo.js';
import { semanaPosAnilha } from '../../nucleo/meta-com-prazo.js';
import { balao } from '../../pecas/balao.js';
import { botaoGrande } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { forja } from '../../pecas/kilo/forja.js';
import { CAEM_PAPEIS } from '../../pecas/papeis.js';

export function desenha({ caderno, tela, agora }) {
  const { semanas } = fogoDe(caderno, agora), naBarra = semanaPosAnilha(caderno, tela.semana, agora);
  const recado = CRESCE_COM.includes(semanas) ? 'Seu fogo cresceu!' : 'Seu fogo continua aceso!', [acao, texto] = naBarra ? ['poe-na-barra', 'Pôr na barra'] : ['volta-para-hoje', 'Continuar'];
  return html`<section class="tela tela--festa com-papeis">
    ${CAEM_PAPEIS}${balao('Mais uma anilha pronta!')}${forja(tamanhoDoFogo(semanas))}
    <h1 class="entra"><b>${semanas}</b> ${semanas === 1 ? 'semana seguida' : 'semanas seguidas'}</h1>
    <p class="entra">${naBarra ? 'Ela vai para a sua barra.' : recado}</p>
    <div class="empurra entra">${botaoGrande(acao, texto, { dados: html` data-volta` })}</div>
  </section>`;
}
