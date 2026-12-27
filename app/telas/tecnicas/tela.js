// A explicação de cada técnica.
import { TECNICAS } from '../../nucleo/tecnicas.js';
import { botaoGrande } from '../../pecas/botoes.js';
import { folhaDoKilo } from '../../pecas/folha-do-kilo.js';
import { html } from '../../pecas/html.js';
import { APONTA_ESPIANDO } from '../../pecas/kilo/aponta.js';

const tecnica = (uma) => html`<div class="poco"><h3>${uma.nome}</h3><p>${uma.regra(uma)}</p></div>`;

export const desenha = () => folhaDoKilo({
  titulo: 'Eu te explico cada uma', fecha: 'fecha-folha', kilo: APONTA_ESPIANDO,
  conteudo: html`${Object.values(TECNICAS).map(tecnica)}${botaoGrande('fecha-folha', 'Entendi')}`,
});
