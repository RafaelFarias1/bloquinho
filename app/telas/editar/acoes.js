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
import { desenhaQuadro, riscaCampo } from '../../pecas/lapis.js';
import { desenha as desenhaEditar } from './tela.js';

const elemento = (id) => document.getElementById(id);
const aberto = () => estado.tela.wid;

function novoTreino() {
  const treino = criaTreino(), [exercicio] = treino.exercises;
  focaDepois('wname');
  depoisDeDesenhar(() => {
    riscaCampo(elemento('fw-wname'));
    desenhaQuadro(elemento(`ed-${exercicio.id}`), { espera: 450 });
  });
  vaiPara({ nome: 'editar', wid: treino.id });
}

function edicaoPronta() {
  const wid = aberto();
  vaiPara(descartaSeVazio(wid) ? { nome: 'hoje' } : { nome: 'treino', wid });
}

function apagaTreinoAberto(botao) {
  if (!confirmaToque(botao, 'apaga-treino', 'apagar o treino inteiro?')) return;
  apagaTreino(aberto());
  vaiPara({ nome: 'hoje' });
  mostraAviso('Treino apagado.');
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
  antes: ({ caderno, tela }) => (treinoDe(caderno, tela.wid) ? null : { nome: 'hoje' }),
  aoTocar: {
    'novo-treino': novoTreino,
    'edicao-pronta': edicaoPronta,
    'apaga-treino': apagaTreinoAberto,
    tecnica({ dataset }) { if (trocaTecnica(aberto(), dataset.e, dataset.t)) desenha(); },
    faixa({ dataset }) { if (trocaFaixa(aberto(), dataset.e, dataset.v === '1')) desenha(); },
    'sobe-exercicio'({ dataset }) { if (poeAntes(aberto(), dataset.e)) desenha(); },
    'novo-exercicio'() {
      const { id } = acrescentaExercicio(aberto());
      focaDepois(`exn-${id}`);
      depoisDeDesenhar(() => desenhaQuadro(elemento(`ed-${id}`), { espera: 80 }));
      desenha();
    },
    'apaga-exercicio'(botao) {
      const { e } = botao.dataset, wid = aberto();
      if (!confirmaToque(botao, `apaga-exercicio:${e}`, 'apagar mesmo?')) return;
      apagaComBorracha(elemento(`ed-${e}`), { fecha: true }, () => {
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
