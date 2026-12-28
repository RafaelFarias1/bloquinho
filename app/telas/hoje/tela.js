// A primeira aba. Mostra o treino em destaque, o Kilo dormindo depois do treino feito ou a tela do primeiro dia.
import { emDeload } from '../../nucleo/deload.js';
import { ehPrimeiroDia, rodadaFeitaHoje, treinoEmDestaque } from '../../nucleo/destaque.js';
import { maiuscula, minuscula, plural } from '../../nucleo/palavras.js';
import { rodadaAberta } from '../../nucleo/rodadas.js';
import { nomeEmPartes } from '../../nucleo/treinos.js';
import { balao } from '../../pecas/balao.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { ACENA } from '../../pecas/kilo/acena.js';
import { REDE } from '../../pecas/kilo/rede.js';
import { treinarAgora } from '../../pecas/treinar-agora.js';
import { feito } from './feito.js';
import { FIM_DA_TELA, nomeComEtiqueta, outrosTreinos } from './outros-treinos.js';
import { espera, primeiroDia } from './primeiro-dia.js';
import { semana } from './semana.js';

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

export function desenha({ caderno, chegada, agora }) {
  if (chegada !== 'pronta' && !caderno.workouts.length && !caderno.logs.length) return espera(chegada);
  if (ehPrimeiroDia(caderno)) return primeiroDia({ caderno });
  const feita = rodadaFeitaHoje(caderno, agora);
  if (feita) return feito({ caderno, agora }, feita);
  const treino = treinoEmDestaque(caderno), aberto = Boolean(treino && rodadaAberta(caderno, treino.id)), leve = emDeload(caderno, agora);
  return html`<section class="tela">
    ${semana({ caderno, agora })}
    ${balao(convite(treino, aberto, leve))}${leve ? REDE : ACENA}
    ${treino ? destaque(treino, aberto, leve) : treinarAgora(null, '', ' botao--alto entra')}
    ${outrosTreinos(caderno, treino)}
    ${FIM_DA_TELA}
  </section>`;
}
