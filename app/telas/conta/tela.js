// A conta e os ajustes da pessoa.
import { botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { CABECA } from '../../pecas/kilo/cabeca.js';
import { opcao } from '../../pecas/opcao.js';
import { linhaDaTroca } from '../../pecas/troca.js';

const TEMAS = [['auto', 'Automático'], ['light', 'Claro'], ['dark', 'Escuro']];

const chave = (ajuste, ligado, texto) => html`<button class="chave" role="switch" aria-checked="${Boolean(ligado)}" data-a="liga-aviso" data-k="${ajuste}">${texto}<span><i></i></span></button>`;

const caminho = (acao, texto) => botaoLiso(acao, html`${texto}${ICONE.segue}`, { classe: ' liso--largo' });

export function desenha({ caderno, troca, instalado }) {
  const { pessoa, settings } = caderno, tema = settings.theme || 'auto';
  return html`<section class="tela conta">
    <header class="quem entra"><span>${CABECA}</span><div><h1>Sua conta</h1><p>${pessoa.email}</p></div></header>
    <p class="cartao troca entra" id="syncStatus" role="status">${linhaDaTroca(troca)}</p>
    <div class="entra"><h2 id="cores">Cores</h2><div class="cores" role="radiogroup" aria-labelledby="cores">${TEMAS.map(([valor, nome]) => opcao('tema', nome, valor === tema, { dados: html` data-v="${valor}"`, uma: true }))}</div></div>
    <div class="entra"><h2>Quando acaba o descanso</h2><div class="cartao chaves">${chave('sound', settings.sound, 'Bipe')}${chave('voice', settings.voice, 'Voz do Kilo')}</div>
      <p class="dica">No iPhone, tira do modo silencioso pra ouvir.</p></div>
    <div class="caminhos entra">
      ${instalado ? '' : caminho('abre-instalar', 'Pôr na tela do celular')}
      ${caminho('abre-tecnicas', 'Entender as técnicas')}
      ${caminho('sai-da-conta', 'Sair da conta')}
    </div>
  </section>`;
}
