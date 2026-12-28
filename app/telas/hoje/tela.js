// A primeira aba. Mostra o primeiro copo da manhã, o treino em destaque, o que já foi feito no dia ou a tela do primeiro dia.
import { emDeload } from '../../nucleo/deload.js';
import { ehPrimeiroDia, rodadaFeitaHoje, treinoEmDestaque } from '../../nucleo/destaque.js';
import { momentoDoDia } from '../../nucleo/dia.js';
import { maiuscula, minuscula, plural } from '../../nucleo/palavras.js';
import { rodadaAberta } from '../../nucleo/rodadas.js';
import { nomeEmPartes } from '../../nucleo/treinos.js';
import { balao } from '../../pecas/balao.js';
import { botaoGrande } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { ACENA } from '../../pecas/kilo/acena.js';
import { BEBE } from '../../pecas/kilo/bebe.js';
import { REDE } from '../../pecas/kilo/rede.js';
import { treinarAgora } from '../../pecas/treinar-agora.js';
import { completo, feito } from './feito.js';
import { fileira } from './fileira.js';
import { FIM_DA_TELA, caminhoDoTreino, nomeComEtiqueta, outrosTreinos } from './outros-treinos.js';
import { espera, primeiroDia } from './primeiro-dia.js';
import { alto, semana } from './semana.js';

function convite(treino, aberto, leve) {
  if (!treino) return 'Bora montar um treino?';
  if (aberto) return 'Seu treino tá aberto. Bora terminar?';
  if (leve) return 'Hoje é leve. Vem comigo!';
  if (!treino.name.trim()) return 'Bora treinar?';
  const { titulo } = nomeEmPartes(treino);
  return `Hoje é dia de ${/^treino/i.test(titulo) ? titulo : minuscula(titulo)}. Bora?`;
}

/** Tocar no cartão abre a lista. O botão grande vai direto para a série. */
function destaque(treino, aberto, leve) {
  const { rotulo } = nomeEmPartes(treino), quantos = leve && treino.exercises.length ? 'metade das séries' : plural(treino.exercises.length, 'exercício', 'exercícios'), dados = html` data-w="${treino.id}"`;
  return html`<div class="cartao destaque entra" data-a="abre-treino"${dados}>
      <h2>${nomeComEtiqueta(treino)}</h2>
      <button class="segue" data-a="abre-treino"${dados}>${rotulo ? `${rotulo}, ${quantos}` : maiuscula(quantos)}${ICONE.segue}</button>
      ${treinarAgora(treino, aberto ? 'Continuar' : 'Bora!')}
    </div>`;
}

/** O treino fica logo abaixo da fileira, para quem quiser treinar antes de beber. */
function manha({ caderno, agora }) {
  const treino = treinoEmDestaque(caderno);
  return html`<section class="tela tela--hoje">
    ${alto({ caderno, agora })}
    ${balao('Bom dia! Primeiro, a água.')}${BEBE}
    <div class="cartao destaque entra"><h2>Primeiro copo</h2><p>Acordar dá sede.</p>${botaoGrande('primeiro-copo', 'Bebi!')}</div>
    ${fileira({ caderno, agora })}
    ${caminhoDoTreino('O treino de hoje é', treino)}
    ${semana({ caderno, agora })}
    ${outrosTreinos(caderno, treino)}
    ${FIM_DA_TELA}
  </section>`;
}

function treinoDoDia({ caderno, agora }) {
  const treino = treinoEmDestaque(caderno), aberto = Boolean(treino && rodadaAberta(caderno, treino.id)), leve = emDeload(caderno, agora);
  return html`<section class="tela tela--hoje">
    ${alto({ caderno, agora })}
    ${balao(convite(treino, aberto, leve))}${leve ? REDE : ACENA}
    ${treino ? destaque(treino, aberto, leve) : treinarAgora(null, '', ' botao--alto entra')}
    ${fileira({ caderno, agora })}
    ${semana({ caderno, agora })}
    ${outrosTreinos(caderno, treino)}
    ${FIM_DA_TELA}
  </section>`;
}

const DO_DIA = { manha, treino: treinoDoDia, feito, completo };

export function desenha({ caderno, chegada, agora }) {
  if (chegada !== 'pronta' && !caderno.workouts.length && !caderno.logs.length) return espera({ caderno, chegada, agora });
  if (ehPrimeiroDia(caderno)) return primeiroDia({ caderno, agora });
  return DO_DIA[momentoDoDia(caderno, agora)]({ caderno, agora }, rodadaFeitaHoje(caderno, agora));
}
