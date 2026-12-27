// O passo a passo para pôr o app na tela do celular.
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { folhaDoKilo } from '../../pecas/folha-do-kilo.js';
import { html } from '../../pecas/html.js';
import { ACENA_ESPIANDO } from '../../pecas/kilo/acena.js';

const passos = (textos) => html`<ol class="passos">${textos.map((texto, i) => html`<li><b>${i + 1}</b><span>${texto}</span></li>`)}</ol>`;
const ENTENDI = botaoGrande('fecha-instalar', 'Entendi');

const noIphone = html`${passos([
  html`Toca em <strong>Compartilhar</strong>, o quadrado com a seta. Se não aparecer, toca antes em <strong>•••</strong>.`,
  html`Rola a lista e toca em <strong>Adicionar à Tela de Início</strong>.`,
  html`Toca em <strong>Adicionar</strong>. Pronto, o Bloquinho aparece lá.`,
])}
    <p class="dica">Abriu pelo WhatsApp ou Instagram? Abre no Safari primeiro (no menu, “Abrir no Safari”). Depois, usa sempre pelo ícone.</p>
    ${ENTENDI}`;

const noAndroid = html`${passos([
  html`Toca no menu <strong>⋮</strong> do Chrome, no canto de cima.`,
  html`Toca em <strong>Adicionar à tela inicial</strong> ou <strong>Instalar app</strong>.`,
  html`Confirma em <strong>Instalar</strong>. Pronto, o Bloquinho aparece lá.`,
])}
    ${ENTENDI}`;

const instalaDireto = html`${botaoGrande('instala', 'Instalar o Bloquinho')}${botaoLiso('fecha-instalar', 'Agora não')}`;

const noComputador = (endereco, temConvite) => html`<p>O Bloquinho foi feito pro celular. Abre este endereço no navegador do celular e ele mostra o passo a passo:</p>
    <p class="poco endereco">${endereco}</p>
    ${temConvite ? botaoLiso('instala', 'Instalar neste computador') : ''}
    ${ENTENDI}`;

function comoFazer({ aparelho, temConvite, endereco }) {
  if (aparelho === 'iphone') return noIphone;
  if (aparelho === 'android') return temConvite ? instalaDireto : noAndroid;
  return noComputador(endereco, temConvite);
}

/** aparelho: iphone, android ou outro. temConvite: o navegador deixa instalar num toque. */
export const desenha = (celular) => folhaDoKilo({
  titulo: 'Me põe na tela do celular?', fecha: 'fecha-instalar', kilo: ACENA_ESPIANDO, cheia: true, volta: true,
  conteudo: html`<div class="instalar"><p>Abre em tela cheia e funciona até sem internet.</p>
      ${comoFazer(celular)}</div>`,
});
