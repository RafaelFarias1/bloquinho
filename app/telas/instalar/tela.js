// O passo a passo para pôr o app na tela do celular.
import { folhaDeBaixo } from '../../pecas/folha-de-baixo.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';

const passo = (icone, texto) => html`<li><span class="ibadge">${icone}</span><span>${texto}</span></li>`;

const noIphone = html`<ol class="isteps">
      ${passo(ICONE.compartilha, html`Toca em <b>Compartilhar</b> (o quadrado com a seta pra cima). Se não aparecer, toca antes em <b>•••</b>.`)}
      ${passo(ICONE.mais, html`Rola a lista e toca em <b>Adicionar à Tela de Início</b>.`)}
      ${passo(ICONE.visto, html`Toca em <b>Adicionar</b>. O Bloquinho aparece junto dos seus apps.`)}
    </ol>
    <p class="t-note">Abriu pelo WhatsApp ou Instagram? Abre no Safari primeiro (no menu, “Abrir no Safari”). Depois, usa sempre pelo ícone.</p>`;

const noAndroid = html`<ol class="isteps">
      ${passo(ICONE.menu, html`Toca no menu <b>⋮</b> do Chrome, no canto de cima.`)}
      ${passo(ICONE.mais, html`Toca em <b>Adicionar à tela inicial</b> ou <b>Instalar app</b>.`)}
      ${passo(ICONE.visto, html`Confirma em <b>Instalar</b>. O ícone aparece na tela do celular.`)}
    </ol>`;

const instalaDireto = html`<button class="btn btn--go btn--wide btn--xl" data-a="instala">${ICONE.mais}<span>Instalar o Bloquinho</span></button>`;

const noComputador = (endereco, temConvite) => html`<p>O Bloquinho foi feito pro celular. Abre este endereço no navegador do celular e ele mostra o passo a passo:</p>
    <p class="iurl">${endereco}</p>
    ${temConvite ? html`<button class="btn btn--wide" data-a="instala">Instalar neste computador</button>` : ''}`;

function comoFazer({ aparelho, temConvite, endereco }) {
  if (aparelho === 'iphone') return noIphone;
  if (aparelho === 'android') return temConvite ? instalaDireto : noAndroid;
  return noComputador(endereco, temConvite);
}

/** aparelho: iphone, android ou outro. temConvite: o navegador deixa instalar num toque. */
export const desenha = (celular) => folhaDeBaixo({
  titulo: 'instT', fecha: 'fecha-instalar', conteudo: html`<div class="ihead"><img class="logo" src="/logo.svg" alt="" width="52" height="52"><h2 id="instT">Põe o Bloquinho na tela do celular</h2></div>
      <p class="t-muted">Assim ele abre em tela cheia, igual um app, e funciona até sem internet na academia.</p>
      ${comoFazer(celular)}
      <button class="link" data-a="fecha-instalar">agora não</button>`,
});
