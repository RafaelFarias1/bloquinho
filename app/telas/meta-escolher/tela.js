// Qual é a meta e em quanto tempo. Nada é guardado aqui: quem guarda é o plano.
import { domingoDe } from '../../nucleo/calendario.js';
import { PRAZOS, TIPOS, comecoDaNova, mesDoFim, metaDe, prazosQueCabem } from '../../nucleo/meta-com-prazo.js';
import { botaoGrande } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { ESPREGUICA } from '../../pecas/kilo/espreguica.js';
import { EXIBE } from '../../pecas/kilo/exibe.js';
import { TREINA_NO_LUGAR } from '../../pecas/kilo/treina.js';
import { TROTA } from '../../pecas/kilo/trota.js';
import { opcao } from '../../pecas/opcao.js';
import { topo } from '../../pecas/topo.js';

const POSES = { forte: TREINA_NO_LUGAR, corpo: EXIBE, secar: TROTA, energia: ESPREGUICA };

function prazos(cabem, { semanas, semData }) {
  if (!cabem.length) return '';
  const botao = ([quantas, nome]) => opcao('escolhe-prazo', nome, quantas === semanas && !semData, { dados: html` data-v="${quantas}"`, uma: true });
  return html`<div class="entra"><h2 id="prazo">Em quanto tempo?</h2><div class="prazos" role="radiogroup" aria-labelledby="prazo">${cabem.map(botao)}</div></div>`;
}

function ateOnde({ semanas, semData }, comeco, agora) {
  if (semData) return `Vai até encher a barra. São ${semanas} anilhas.`;
  return `${comeco > domingoDe(agora) ? 'Começa no domingo e vai' : 'Vai'} até ${mesDoFim(comeco, semanas)}. São ${semanas} semanas.`;
}

export function desenha({ caderno, tela, agora }) {
  const meta = tela.mudando ? metaDe(caderno, agora) : null, comeco = meta ? meta.comeco : comecoDaNova(caderno, agora);
  const cartao = ([tipo, nome]) => opcao('escolhe-tipo', html`${POSES[tipo]}${nome}`, tipo === tela.tipo, { dados: html` data-v="${tipo}"`, uma: true });
  return html`<section class="tela tela--escolher">
    ${meta ? topo({ volta: 'abre-meta', texto: 'Sua meta' }) : topo({ volta: 'volta-para-hoje', texto: 'Treino' })}
    <h1 class="entra" id="qual-meta">Qual é a sua meta?</h1>
    <div class="tipos entra" role="radiogroup" aria-labelledby="qual-meta">${TIPOS.map(cartao)}</div>
    ${prazos(meta ? prazosQueCabem(meta, agora) : PRAZOS, tela)}
    <p class="ate-onde entra">${ateOnde(tela, comeco, agora)}</p>
    <div class="empurra entra">${botaoGrande('monta-plano', 'Montar meu plano')}</div>
  </section>`;
}
