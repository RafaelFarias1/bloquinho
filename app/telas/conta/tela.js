// A identificação e os ajustes da pessoa.
import { rodape } from '../../pecas/abas.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { situacaoDaTroca } from '../../pecas/troca.js';

const miniatura = (tema) => html`<span class="sw" data-theme="${tema}" aria-hidden="true"><i class="sw-cover"></i><i class="sw-line"></i><i class="sw-line"></i><i class="sw-stamp"></i></span>`;
const TEMAS = [
  { tema: 'auto', nome: 'Automático', nota: 'segue o celular', desenho: html`<span class="sw sw--auto" aria-hidden="true">${miniatura('light')}${miniatura('dark')}</span>` },
  { tema: 'light', nome: 'Claro', nota: 'página clara', desenho: miniatura('light') },
  { tema: 'dark', nome: 'Escuro', nota: 'página escura', desenho: miniatura('dark') },
];

const opcaoDeTema = ({ tema, nome, nota, desenho }, escolhido) => html`<button class="theme-opt${tema === escolhido ? ' on' : ''}" role="radio" aria-checked="${tema === escolhido}" data-a="tema" data-v="${tema}">${desenho}<b>${nome}</b><small>${nota}</small></button>`;

const chave = (ajuste, ligado, texto) => html`<button class="toggle" data-a="liga-aviso" data-k="${ajuste}" aria-pressed="${Boolean(ligado)}"><span class="toggle-box">${ligado ? ICONE.visto : ''}</span>${texto}</button>`;

const noCelular = html`<h2 class="t-section">No celular</h2><button class="btn btn--ghost btn--wide" data-a="abre-instalar">${ICONE.celular}<span>Pôr na tela do celular</span></button>`;

export function desenha({ caderno, troca, instalado }) {
  const { pessoa, settings } = caderno, tema = settings.theme || 'auto';
  return html`<h1 class="t-title t-title--print page-top">Conta</h1>
  <p class="t-note">A identificação e as configurações da sua caderneta.</p>
  <section class="ident" aria-label="Identificação">
    <h2 class="ident-title">Esta caderneta pertence a</h2>
    <p class="ident-line"><span class="t-label">Nome</span><b>${pessoa.email.split('@')[0]}</b></p>
    <p class="ident-line ident-line--mail"><span class="t-label">E-mail</span><b>${pessoa.email}</b></p>
    <p class="t-note" id="syncStatus" role="status">${situacaoDaTroca(troca)}</p>
    <button class="link link--danger" data-a="sai-da-conta">sair da conta</button>
  </section>
  <h2 class="t-section">Aparência</h2>
  <div class="theme-pick" role="radiogroup" aria-label="Tema">${TEMAS.map((opcao) => opcaoDeTema(opcao, tema))}</div>
  <h2 class="t-section">Avisos na série</h2>
  <div class="toggles">
    ${chave('sound', settings.sound, 'bipe')}
    ${chave('voice', settings.voice, 'voz (“bloco 3, vai!”)')}
  </div>
  <p class="t-note">No iPhone, tira do modo silencioso pra ouvir os avisos.</p>
  ${instalado ? '' : noCelular}
  ${rodape('conta')}`;
}
