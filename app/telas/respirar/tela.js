// A pausa de um minuto: a roda cresce para puxar o ar e diminui para soltar.
import { relogio } from '../../nucleo/datas.js';
import { botaoGrande } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { MEDITA } from '../../pecas/kilo/medita.js';
import { topo } from '../../pecas/topo.js';

const SEGUNDO = 1000;
/** ate é quando a pausa acaba. */
export const tempoDaPausa = (ate, agora) => (agora >= ate ? 'Pronto!' : relogio(Math.ceil((ate - agora) / SEGUNDO) * SEGUNDO));

export const desenha = ({ tela, agora }) => html`<section class="tela tela--respirar">
    ${topo({ volta: 'abre-sono', texto: 'Sono', lado: html`<span id="tempo-da-pausa" class="topo-meio" role="timer">${tempoDaPausa(tela.ate, agora)}</span>` })}
    <div class="roda-do-ar"><i></i>${MEDITA}</div>
    <p class="puxa-e-solta entra"><span>Puxa o ar</span><span>Solta devagar</span></p>
    <div class="empurra entra">${botaoGrande('abre-sono', 'Tô melhor', { classe: ' botao--alto' })}</div>
  </section>`;
