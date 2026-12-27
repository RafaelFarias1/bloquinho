import { confirmaToque } from '../../casca/confirma.js';
import { abreFolha, desenha, desenhaFolha } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { anotaAtividade, apagaAtividade, corrigeAtividade } from '../../dados/rodadas.js';
import { UMA_HORA, ehJiuJitsu, fichaDaAtividade, fichaEmBranco } from '../../nucleo/atividades.js';
import { limita } from '../../nucleo/numeros.js';
import { rodadaDe } from '../../nucleo/rodadas.js';
import { mostraAviso } from '../../pecas/aviso.js';
import { desenha as desenhaAtividade } from './tela.js';

const HORA_E_MEIA = 90, CINCO_MINUTOS = 5;

function muda(dados) {
  Object.assign(estado.folha, dados);
  desenhaFolha();
}

const guardaTexto = (campo) => ({ value }) => { if (estado.folha) estado.folha[campo] = value; };

/** Jiu-jitsu começa com hora e meia. Numa correção, o tempo é o que a pessoa já tinha anotado. */
const tempoDe = (nome, { sid, minutos }) => (!sid && ehJiuJitsu(nome) && minutos === UMA_HORA ? HORA_E_MEIA : minutos);

function anota() {
  const { folha } = estado;
  if (!folha.atividade.trim()) {
    mostraAviso('Escreve o que você fez.');
    document.getElementById('fName')?.focus();
    return;
  }
  if (folha.sid) corrigeAtividade(folha);
  else anotaAtividade(folha);
  estado.folha = null;
  desenha();
  mostraAviso(folha.sid ? 'Atividade corrigida.' : 'Anotado no calendário.');
}

export const atividade = {
  nome: 'atividade',
  desenha: desenhaAtividade,
  /** Com sid, corrige uma atividade já anotada. Sem, anota uma nova no dia. */
  abre({ dia, sid }) {
    const rodada = sid && rodadaDe(estado.caderno, sid);
    if (sid && !rodada) return null;
    return { ...(rodada ? fichaDaAtividade(rodada) : fichaEmBranco(dia)), trocando: false, todosOsGolpes: false };
  },
  vale: ({ caderno, folha }) => !folha.sid || Boolean(rodadaDe(caderno, folha.sid)),
  aoTocar: {
    'nova-atividade'({ dataset }) { abreFolha('atividade', { dia: dataset.d }); },
    'corrige-atividade'({ dataset }) { abreFolha('atividade', { sid: dataset.s }); },
    'escolhe-atividade'({ dataset }) { muda({ atividade: dataset.v, minutos: tempoDe(dataset.v, estado.folha), trocando: false }); },
    'troca-de-atividade'() { muda({ trocando: true }); },
    kimono({ dataset }) { muda({ kimono: dataset.v === '1' }); },
    rolas({ dataset }) { muda({ rolas: limita(estado.folha.rolas + +dataset.d, 0, 40) }); },
    'todos-os-golpes'() { muda({ todosOsGolpes: true }); },
    golpe({ dataset }) {
      const { golpes } = estado.folha, golpe = dataset.v;
      muda({ golpes: golpes.includes(golpe) ? golpes.filter((outro) => outro !== golpe) : [...golpes, golpe] });
    },
    'tempo-da-atividade'({ dataset }) { muda({ minutos: limita((estado.folha.minutos ?? 0) + dataset.d * CINCO_MINUTOS, 5, 600) }); },
    'anota-atividade': anota,
    'apaga-atividade'(botao) {
      const { s } = botao.dataset;
      if (!confirmaToque(botao, `apaga-atividade:${s}`, 'Apagar mesmo?')) return;
      apagaAtividade(s);
      desenha();
      mostraAviso('Atividade apagada.');
    },
  },
  aoEscrever: {
    'nome-da-atividade': guardaTexto('atividade'),
    'nota-da-atividade': guardaTexto('nota'),
    'outros-golpes': guardaTexto('outrosGolpes'),
  },
  aoMudar: {
    /** Escreveu "jiu-jitsu" à mão: a ficha de jiu-jitsu aparece. */
    'nome-da-atividade'({ value }) { if (estado.folha && ehJiuJitsu(value)) muda({ atividade: value, trocando: false }); },
  },
};
