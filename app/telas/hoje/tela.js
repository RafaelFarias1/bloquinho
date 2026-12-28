// A primeira aba. Mostra o primeiro copo da manhã, a hora de deitar, o treino em destaque, a água ou a comida que falta, o que já foi feito no dia ou a tela do primeiro dia.
import { caraDoDia } from '../../nucleo/cara.js';
import { emDeload } from '../../nucleo/deload.js';
import { ehPrimeiroDia, rodadaFeitaHoje, treinoEmDestaque } from '../../nucleo/destaque.js';
import { momentoDoDia } from '../../nucleo/dia.js';
import { maiuscula, minuscula, plural } from '../../nucleo/palavras.js';
import { rodadaAberta } from '../../nucleo/rodadas.js';
import { nomeEmPartes } from '../../nucleo/treinos.js';
import { botaoGrande } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';
import { ACENA } from '../../pecas/kilo/acena.js';
import { BEBE } from '../../pecas/kilo/bebe.js';
import { EXIBE_CAINDO } from '../../pecas/kilo/exibe.js';
import { REDE } from '../../pecas/kilo/rede.js';
import { treinarAgora } from '../../pecas/treinar-agora.js';
import { cartaoDoCuidado, kiloDoDia, oQueFalta, recadoDoCansaco } from './cara.js';
import { completo, feito } from './feito.js';
import { fileira } from './fileira.js';
import { noite } from './noite.js';
import { FIM_DA_TELA, nomeComEtiqueta, outrosTreinos, treinoPorFazer } from './outros-treinos.js';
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

/** Tocar no cartão abre a lista. O botão grande vai direto para a série. O recado de quem dormiu mal fica no lugar do resumo, como no desenho. */
function destaque(treino, aberto, leve, recado) {
  const { rotulo } = nomeEmPartes(treino), quantos = leve && treino.exercises.length ? 'metade das séries' : plural(treino.exercises.length, 'exercício', 'exercícios'), resumo = rotulo ? `${rotulo}, ${quantos}` : maiuscula(quantos), dados = html` data-w="${treino.id}"`;
  return html`<div class="cartao destaque entra" data-a="abre-treino"${dados}>
      <h2>${nomeComEtiqueta(treino)}</h2>
      <button class="segue" data-a="abre-treino"${dados}>${recado || resumo}${ICONE.segue}</button>
      ${treinarAgora(treino, aberto ? 'Continuar' : 'Bora!')}
    </div>`;
}

/** A água ou a comida com o botão grande. O treino fica logo abaixo da fileira, para quem quiser treinar antes. */
const cuidadoPrimeiro = ({ caderno, agora }, { cara, bem, cartao }) => html`<section class="tela tela--hoje">
    ${alto({ caderno, agora })}
    ${kiloDoDia(cara, bem)}
    ${cartao}
    ${fileira({ caderno, agora })}
    ${treinoPorFazer({ caderno, agora }, recadoDoCansaco(cara))}
  </section>`;

/** A manhã não muda com a cara do dia. */
const manha = (mostrando) => cuidadoPrimeiro(mostrando, {
  cara: { falta: '', cansaco: null }, bem: { fala: 'Bom dia! Primeiro, a água.', kilo: BEBE }, cartao: cartaoDoCuidado('Primeiro copo', 'Acordar dá sede.', botaoGrande('bebi', 'Bebi!')),
});

function poseDoTreino(leve, forte) {
  if (leve) return REDE;
  return forte ? EXIBE_CAINDO : ACENA;
}

function treinoDoDia({ caderno, agora }) {
  const treino = treinoEmDestaque(caderno), aberto = Boolean(treino && rodadaAberta(caderno, treino.id)), leve = emDeload(caderno, agora), cara = caraDoDia(caderno, agora);
  const bem = { fala: convite(treino, aberto, leve), kilo: poseDoTreino(leve, cara.forte) };
  if (cara.botao) return cuidadoPrimeiro({ caderno, agora }, { cara, bem, cartao: oQueFalta(cara, caderno) });
  return html`<section class="tela tela--hoje">
    ${alto({ caderno, agora })}
    ${kiloDoDia(cara, bem)}
    ${treino ? destaque(treino, aberto, leve, recadoDoCansaco(cara)) : treinarAgora(null, '', ' botao--alto entra')}
    ${fileira({ caderno, agora })}
    ${semana({ caderno, agora })}
    ${outrosTreinos(caderno, treino)}
    ${FIM_DA_TELA}
  </section>`;
}

const DO_DIA = { noite, manha, treino: treinoDoDia, feito, completo };

export function desenha({ caderno, chegada, agora }) {
  if (chegada !== 'pronta' && !caderno.workouts.length && !caderno.logs.length) return espera({ caderno, chegada, agora });
  const momento = momentoDoDia(caderno, agora);
  if (momento !== 'noite' && ehPrimeiroDia(caderno)) return primeiroDia({ caderno, agora });
  return DO_DIA[momento]({ caderno, agora }, rodadaFeitaHoje(caderno, agora));
}
