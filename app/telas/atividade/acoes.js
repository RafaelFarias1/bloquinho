import { apagaComBorracha } from '../../casca/apaga.js';
import { confirmaToque } from '../../casca/confirma.js';
import { abreFolha, desenha, desenhaFolha } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { anotaAtividade, apagaAtividade } from '../../dados/rodadas.js';
import { ehJiuJitsu } from '../../nucleo/atividades.js';
import { limita } from '../../nucleo/numeros.js';
import { mostraAviso } from '../../pecas/aviso.js';
import { segueEscrita } from '../../pecas/campo.js';
import { desenha as desenhaAtividade } from './tela.js';

const UMA_HORA = 60, HORA_E_MEIA = 90;

function muda(dados) {
  Object.assign(estado.folha, dados);
  desenhaFolha();
}

const guardaTexto = (campo) => ({ value }) => { if (estado.folha) estado.folha[campo] = value; };

export const atividade = {
  nome: 'atividade',
  desenha: desenhaAtividade,
  abre: ({ dia }) => ({ dia, atividade: '', minutos: UMA_HORA, nota: '', kimono: true, rolas: 0, golpes: [], outrosGolpes: '', jaSubiu: false }),
  aoTocar: {
    'nova-atividade'({ dataset }) {
      abreFolha('atividade', { dia: dataset.d });
      estado.folha.jaSubiu = true; // redesenhada sem fechar, a folha não sobe de novo
    },
    'escolhe-atividade'({ dataset }) {
      const nome = dataset.v, { minutos } = estado.folha;
      muda({ atividade: nome, minutos: ehJiuJitsu(nome) && minutos === UMA_HORA ? HORA_E_MEIA : minutos });
      segueEscrita(document.getElementById('fName'), true);
    },
    kimono({ dataset }) { muda({ kimono: dataset.v === '1' }); },
    rolas({ dataset }) { muda({ rolas: limita(estado.folha.rolas + +dataset.d, 0, 40) }); },
    golpe({ dataset }) {
      const { golpes } = estado.folha, golpe = dataset.v;
      muda({ golpes: golpes.includes(golpe) ? golpes.filter((outro) => outro !== golpe) : [...golpes, golpe] });
    },
    'tempo-da-atividade'({ dataset }) {
      const minutos = limita(estado.folha.minutos + +dataset.d, 5, 600);
      estado.folha.minutos = minutos;
      document.getElementById('fMin').textContent = `${minutos} min`;
    },
    'anota-atividade'() {
      if (!estado.folha.atividade.trim()) {
        mostraAviso('Escreve o que você fez.');
        document.getElementById('fName')?.focus();
        return;
      }
      anotaAtividade(estado.folha);
      estado.folha = null;
      desenha();
      mostraAviso('Anotado no calendário.');
    },
    'apaga-atividade'(botao) {
      const { s } = botao.dataset;
      if (!confirmaToque(botao, `apaga-atividade:${s}`, 'apagar mesmo?')) return;
      apagaComBorracha(botao.closest('.sess'), { fecha: true }, () => {
        apagaAtividade(s);
        desenha();
        mostraAviso('Atividade apagada.');
      });
    },
  },
  aoEscrever: {
    'nome-da-atividade': guardaTexto('atividade'),
    'nota-da-atividade': guardaTexto('nota'),
    'outros-golpes': guardaTexto('outrosGolpes'),
  },
  aoMudar: {
    /** Escreveu "jiu-jitsu" à mão: a ficha de jiu-jitsu aparece. */
    'nome-da-atividade'({ value }) {
      if (estado.folha && ehJiuJitsu(value) !== Boolean(document.querySelector('.bjj'))) muda({ atividade: value });
    },
  },
};
