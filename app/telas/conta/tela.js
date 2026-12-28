// A conta e os ajustes da pessoa.
import { botaoLiso } from '../../pecas/botoes.js';
import { chave } from '../../pecas/chave.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { quem } from '../../pecas/quem.js';
import { nomeDoTema } from '../../pecas/temas.js';
import { topo } from '../../pecas/topo.js';
import { linhaDaTroca } from '../../pecas/troca.js';

const aviso = (ajuste, ligado, texto) => chave('liga-aviso', texto, ligado, { dados: html` data-k="${ajuste}"` });

const caminho = (acao, texto, dados = '') => botaoLiso(acao, html`${texto}${ICONE.segue}`, { dados, classe: ' liso--largo' });

export function desenha({ caderno, troca, instalado }) {
  const { pessoa, settings } = caderno;
  return html`<section class="tela conta">
    ${topo({ volta: 'aba', texto: 'Voltar', dados: html` data-v="cuidados"` })}
    ${quem('Sua conta', pessoa.email)}
    <p class="cartao troca entra" id="syncStatus" role="status">${linhaDaTroca(troca)}</p>
    <div class="entra"><h2 id="cores">Cores</h2><div class="caminhos">${caminho('abre-temas', nomeDoTema(settings.theme), html` aria-describedby="cores"`)}</div></div>
    <div class="entra"><h2>Quando acaba o descanso</h2><div class="cartao chaves">${aviso('sound', settings.sound, 'Bipe')}${aviso('voice', settings.voice, 'Voz do Kilo')}</div>
      <p class="dica">No iPhone, tira do modo silencioso pra ouvir.</p></div>
    <div class="caminhos entra">
      ${instalado ? '' : caminho('abre-instalar', 'Pôr na tela do celular')}
      ${caminho('abre-tecnicas', 'Entender as técnicas')}
      ${caminho('sai-da-conta', 'Sair da conta')}
    </div>
  </section>`;
}
