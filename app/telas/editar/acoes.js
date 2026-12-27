import { apagaComBorracha } from '../../casca/apaga.js';
import { confirmaToque } from '../../casca/confirma.js';
import { depoisDeDesenhar, desenha, focaDepois } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { vaiPara } from '../../casca/navegacao.js';
import {
  acrescentaExercicio, apagaExercicio, apagaTreino, criaTreino, daNomeAoExercicio, daNomeAoTreino, descartaSeVazio, poeAntes,
  trocaFaixa, trocaNumero, trocaTecnica,
} from '../../dados/treinos.js';
import { treinoDe } from '../../nucleo/treinos.js';
import { mostraAviso } from '../../pecas/aviso.js';
import { cartaoDoTreino } from '../../pecas/cartao-treino.js';
import { desenhaQuadro, escreveLinhas, riscaCampo } from '../../pecas/lapis.js';
import { desenha as desenhaEditar } from './tela.js';

const elemento = (id) => document.getElementById(id);
const aberto = () => estado.tela.wid;

function novoTreino() {
  const treino = criaTreino(), [exercicio] = treino.exercises;
  estado.recente.treino = treino.id;
  estado.recente.exercicios.add(exercicio.id);
  focaDepois('wname');
  depoisDeDesenhar(() => {
    riscaCampo(elemento('fw-wname'));
    desenhaQuadro(elemento(`ed-${exercicio.id}`), { espera: 450 });
  });
  vaiPara({ nome: 'editar', wid: treino.id });
}

function edicaoPronta() {
  const wid = aberto(), { recente } = estado, novos = [...recente.exercicios];
  recente.exercicios.clear();
  if (descartaSeVazio(wid)) {
    if (recente.treino === wid) recente.treino = null;
    vaiPara({ nome: 'caderno' });
    return;
  }
  depoisDeDesenhar(() => setTimeout(() => escreveLinhas(novos.map((id) => elemento(`row-${id}`)).filter(Boolean)), 380));
  vaiPara({ nome: 'treino', wid });
}

/** O cartão aparece na capa, e a borracha apaga ele lá. */
function apagaNaCapa(cartao, lugar) {
  const capa = document.querySelector('.cards');
  if (!capa) return;
  const molde = document.createElement('div');
  molde.innerHTML = cartao;
  const apagado = molde.firstElementChild, outros = capa.querySelectorAll('.wcard');
  apagado.removeAttribute('data-a');
  apagado.setAttribute('aria-hidden', 'true');
  apagado.tabIndex = -1;
  if (!outros.length) capa.innerHTML = '';
  capa.insertBefore(apagado, outros[lugar] || null);
  setTimeout(() => apagaComBorracha(apagado, { fecha: true }, () => {
    desenha();
    mostraAviso('Treino apagado.');
  }), 450);
}

function apagaTreinoAberto(botao) {
  if (!confirmaToque(botao, 'apaga-treino', 'apagar o treino inteiro?')) return;
  const { caderno, recente } = estado, treino = treinoDe(caderno, aberto()), lugar = caderno.workouts.indexOf(treino);
  const cartao = cartaoDoTreino(caderno, treino);
  apagaTreino(treino.id);
  if (recente.treino === treino.id) recente.treino = null;
  depoisDeDesenhar(() => apagaNaCapa(cartao, lugar));
  vaiPara({ nome: 'caderno' });
}

function mudaNumero(campo) {
  const { e, k } = campo.dataset, exercicio = trocaNumero(aberto(), e, k, parseInt(campo.value, 10));
  if (!exercicio) return;
  campo.value = exercicio[k];
  // na faixa, mexer no mínimo ou no máximo pode mudar o outro
  const outro = { goal: 'reps', reps: 'goal' }[k], campoDoOutro = elemento(`n-${outro}-${e}`);
  if (campoDoOutro) campoDoOutro.value = exercicio[outro];
}

export const editar = {
  nome: 'editar',
  desenha: desenhaEditar,
  antes: ({ caderno, tela }) => (treinoDe(caderno, tela.wid) ? null : { nome: 'caderno' }),
  aoTocar: {
    'novo-treino': novoTreino,
    'edicao-pronta': edicaoPronta,
    'apaga-treino': apagaTreinoAberto,
    tecnica({ dataset }) { if (trocaTecnica(aberto(), dataset.e, dataset.t)) desenha(); },
    faixa({ dataset }) { if (trocaFaixa(aberto(), dataset.e, dataset.v === '1')) desenha(); },
    'sobe-exercicio'({ dataset }) { if (poeAntes(aberto(), dataset.e)) desenha(); },
    'novo-exercicio'() {
      const { id } = acrescentaExercicio(aberto());
      estado.recente.exercicios.add(id);
      focaDepois(`exn-${id}`);
      depoisDeDesenhar(() => desenhaQuadro(elemento(`ed-${id}`), { espera: 80 }));
      desenha();
    },
    'apaga-exercicio'(botao) {
      const { e } = botao.dataset, wid = aberto();
      if (!confirmaToque(botao, `apaga-exercicio:${e}`, 'apagar mesmo?')) return;
      apagaComBorracha(elemento(`ed-${e}`), { fecha: true }, () => {
        estado.recente.exercicios.delete(e);
        apagaExercicio(wid, e);
        desenha();
      });
    },
  },
  aoEscrever: {
    'nome-do-treino'({ value }) { daNomeAoTreino(aberto(), value); },
    'nome-do-exercicio'({ value, dataset }) { daNomeAoExercicio(aberto(), dataset.e, value); },
  },
  aoMudar: { 'numero-do-exercicio': mudaNumero },
};
