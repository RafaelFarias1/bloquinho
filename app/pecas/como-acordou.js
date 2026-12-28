// A pergunta "Como você acordou?", com um Kilo em cada resposta. Tocar na marcada desmarca: responder não é obrigatório.
import { COMO_ACORDOU } from '../nucleo/sono.js';
import { html } from './html.js';
import { JOIA_NO_LUGAR } from './kilo/joia.js';
import { PULA_NO_LUGAR } from './kilo/pula.js';
import { SEDE_NO_LUGAR } from './kilo/sede.js';

const POSES = { novo: PULA_NO_LUGAR, normal: JOIA_NO_LUGAR, moido: SEDE_NO_LUGAR };

/** acao é o toque de cada resposta, com a escolhida em data-v. como é a marcada, ou null. */
export const comoAcordou = (acao, como) => html`<div class="como-acordou entra" role="group" aria-labelledby="como-acordou"><p id="como-acordou">Como você acordou?</p>
    <div>${COMO_ACORDOU.map(([valor, nome]) => html`<button data-a="${acao}" data-v="${valor}" aria-pressed="${valor === como}">${POSES[valor]}${nome}</button>`)}</div></div>`;
