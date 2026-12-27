// A primeira aba. Mostra o treino em destaque, o Kilo dormindo depois do treino feito ou a tela do primeiro dia.
import { ehPrimeiroDia, rodadaFeitaHoje, treinoEmDestaque } from '../../nucleo/destaque.js';
import { minuscula, plural } from '../../nucleo/palavras.js';
import { rodadaAberta } from '../../nucleo/rodadas.js';
import { nomeEmPartes } from '../../nucleo/treinos.js';
import { balao } from '../../pecas/balao.js';
import { botaoGrande } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { ACENA } from '../../pecas/kilo/acena.js';
import { feito } from './feito.js';
import { FIM_DA_TELA, nomeComEtiqueta, outrosTreinos } from './outros-treinos.js';
import { espera, primeiroDia } from './primeiro-dia.js';
import { semana } from './semana.js';

function convite(treino, aberto) {
  if (!treino) return 'Bora montar um treino?';
  if (aberto) return 'Seu treino tá aberto. Bora terminar?';
  if (!treino.name.trim()) return 'Bora treinar?';
  const { titulo } = nomeEmPartes(treino);
  return `Hoje é dia de ${/^treino/i.test(titulo) ? titulo : minuscula(titulo)}. Bora?`;
}

/** Tocar no cartão abre a lista. O botão grande vai direto para a série. */
function destaque(treino, aberto) {
  const { rotulo } = nomeEmPartes(treino), quantos = plural(treino.exercises.length, 'exercício', 'exercícios'), dados = html` data-w="${treino.id}"`;
  const botao = treino.exercises.length ? botaoGrande('comeca-treino', aberto ? 'Continuar' : 'Bora!', { dados }) : botaoGrande('edita-treino', 'Pôr exercícios', { dados });
  return html`<div class="cartao destaque entra" data-a="abre-treino"${dados}>
      <h2>${nomeComEtiqueta(treino)}</h2>
      <button class="segue" data-a="abre-treino"${dados}>${rotulo ? `${rotulo}, ` : ''}${quantos}${ICONE.segue}</button>
      ${botao}
    </div>`;
}

export function desenha({ caderno, chegada, agora }) {
  if (chegada !== 'pronta' && !caderno.workouts.length && !caderno.logs.length) return espera(chegada);
  if (ehPrimeiroDia(caderno)) return primeiroDia({ caderno });
  const feita = rodadaFeitaHoje(caderno, agora);
  if (feita) return feito({ caderno, agora }, feita);
  const treino = treinoEmDestaque(caderno), aberto = Boolean(treino && rodadaAberta(caderno, treino.id));
  return html`<section class="tela">
    ${semana({ caderno, agora })}
    ${balao(convite(treino, aberto))}${ACENA}
    ${treino ? destaque(treino, aberto) : botaoGrande('novo-treino', 'Montar meu treino', { classe: ' botao--alto entra' })}
    ${outrosTreinos(caderno, treino)}
    ${FIM_DA_TELA}
  </section>`;
}
