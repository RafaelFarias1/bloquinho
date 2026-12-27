import { confirmaToque } from '../../casca/confirma.js';
import { desenha, focaDepois } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { vaiPara } from '../../casca/navegacao.js';
import {
  acrescentaExercicio, andaNumero, apagaExercicio, apagaTreino, criaTreino, daNomeAoExercicio, daNomeAoTreino, descartaSeVazio, moveExercicio,
  trocaFaixa, trocaNumero, trocaTecnica,
} from '../../dados/treinos.js';
import { treinoDe } from '../../nucleo/treinos.js';
import { mostraAviso } from '../../pecas/aviso.js';
import { desenha as desenhaEditar } from './tela.js';

const doTreino = () => estado.tela.wid;

function redesenha(tela = {}) {
  estado.tela = { ...estado.tela, ...tela };
  desenha();
}

/** Um exercício fica aberto por vez. */
const abre = (eid) => redesenha({ aberto: eid, escolhendoTecnica: false });

function novoTreino() {
  const { id } = criaTreino();
  focaDepois('wname');
  vaiPara({ nome: 'editar', wid: id });
}

function edicaoPronta() {
  const wid = doTreino();
  vaiPara(descartaSeVazio(wid) ? { nome: 'hoje' } : { nome: 'treino', wid });
}

function apagaTreinoAberto(botao) {
  if (!confirmaToque(botao, 'Apagar mesmo?')) return;
  apagaTreino(doTreino());
  vaiPara({ nome: 'hoje' });
  mostraAviso('Treino apagado.');
}

/** Muda só os campos, sem redesenhar: a pessoa pode ter saído do número tocando em outro botão. */
function escreveNumero(campo) {
  const { e, k } = campo.dataset, exercicio = trocaNumero(doTreino(), e, k, parseInt(campo.value, 10));
  if (!exercicio) return;
  campo.value = exercicio[k];
  // na faixa, mexer no mínimo ou no máximo pode mudar o outro
  const outro = { goal: 'reps', reps: 'goal' }[k], campoDoOutro = document.getElementById(`n-${outro}-${e}`);
  if (campoDoOutro) campoDoOutro.value = exercicio[outro];
}

export const editar = {
  nome: 'editar',
  desenha: desenhaEditar,
  /** Ao entrar, ou se o aberto foi apagado, abre o primeiro. Ele fica guardado: mudar de lugar não abre nem fecha nada. */
  antes({ caderno, tela }) {
    const treino = treinoDe(caderno, tela.wid);
    if (!treino) return { nome: 'hoje' };
    if (!treino.exercises.some(({ id }) => id === tela.aberto)) tela.aberto = treino.exercises[0]?.id;
    return null;
  },
  aoTocar: {
    'novo-treino': novoTreino,
    'edicao-pronta': edicaoPronta,
    'apaga-treino': apagaTreinoAberto,
    'abre-exercicio'({ dataset }) { abre(dataset.e); },
    'escolhe-tecnica'() { redesenha({ escolhendoTecnica: !estado.tela.escolhendoTecnica }); },
    tecnica({ dataset }) {
      trocaTecnica(doTreino(), dataset.e, dataset.t);
      redesenha({ escolhendoTecnica: false });
    },
    faixa({ dataset }) { if (trocaFaixa(doTreino(), dataset.e, dataset.v === '1')) redesenha(); },
    'anda-numero'({ dataset }) { if (andaNumero(doTreino(), dataset.e, dataset.k, +dataset.d)) redesenha(); },
    'move-exercicio'({ dataset }) { if (moveExercicio(doTreino(), dataset.e, +dataset.d)) redesenha(); },
    'novo-exercicio'() {
      const { id } = acrescentaExercicio(doTreino());
      focaDepois(`exn-${id}`);
      abre(id);
    },
    'apaga-exercicio'(botao) {
      if (!confirmaToque(botao, 'Apagar mesmo?')) return;
      apagaExercicio(doTreino(), botao.dataset.e);
      redesenha();
    },
  },
  aoEscrever: {
    'nome-do-treino'({ value }) { daNomeAoTreino(doTreino(), value); },
    'nome-do-exercicio'({ value, dataset }) { daNomeAoExercicio(doTreino(), dataset.e, value); },
  },
  aoMudar: { 'numero-do-exercicio': escreveNumero },
};
