import { abreFolha, desenha as desenhaTela, fechaFolha } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { vaiPara } from '../../casca/navegacao.js';
import { seguraToques } from '../../casca/toque-seguido.js';
import { apagaHabito, criaHabito, marcaHabito, mudaHabito, pausaHabito } from '../../dados/habitos.js';
import { chaveDoDia } from '../../nucleo/datas.js';
import { comOuSemODia, faltaNoHabito, habitoDe, habitoEmBranco } from '../../nucleo/habitos.js';
import { mostraAviso } from '../../pecas/aviso.js';
import { desenha, desenhaPergunta } from './tela.js';

const habitoAberto = ({ caderno, tela }) => habitoDe(caderno, tela.id, chaveDoDia(Date.now()));

function mudaFicha(dados) {
  estado.tela = { ...estado.tela, ficha: { ...estado.tela.ficha, ...dados } };
  desenhaTela();
}

/** O botão grande fica no mesmo lugar nas duas telas: um segundo toque sem querer não faz nada. */
function vaiComCalma(tela) {
  vaiPara(tela);
  seguraToques();
}

function cria(ficha) {
  criaHabito(ficha);
  vaiComCalma({ nome: 'hoje' });
  mostraAviso(ficha.dias.includes(new Date().getDay()) ? 'Hábito criado!' : 'Hábito criado! Ele aparece nos dias que você escolheu.');
}

function salva({ id, ficha, antes, de }) {
  mudaHabito(id, ficha, antes);
  vaiComCalma(de);
  mostraAviso('Hábito salvo.');
}

function pausa(pausado) {
  pausaHabito(estado.tela.id, pausado);
  desenhaTela();
  mostraAviso(pausado ? 'Pausado. Suas marcas estão guardadas.' : 'De volta! Suas marcas estão aqui.');
}

/** tela.id é o hábito aberto, ou nada se é um novo. tela.ficha é o que a pessoa está preenchendo, tela.antes como estava ao abrir, e tela.de para onde ela volta. */
export const habito = {
  nome: 'habito',
  desenha,
  momento: ({ tela }) => tela.id ?? 'novo',
  /** O hábito pode ter sido apagado em outra aba ou em outro aparelho. */
  antes: ({ caderno, tela }) => (tela.id && !habitoAberto({ caderno, tela }) ? tela.de : null),
  aoTocar: {
    'cria-um-habito'() { vaiComCalma({ nome: 'habito', ficha: habitoEmBranco(), de: estado.tela }); },
    'abre-habito'({ dataset }) {
      const ficha = habitoDe(estado.caderno, dataset.h, chaveDoDia(Date.now()));
      if (ficha) vaiPara({ nome: 'habito', id: ficha.id, ficha, antes: ficha, de: estado.tela });
    },
    'sai-do-habito'() { vaiPara(estado.tela.de); },
    'cara-do-habito'({ dataset }) { mudaFicha({ cara: dataset.v }); },
    'dia-do-habito'({ dataset }) { mudaFicha({ dias: comOuSemODia(estado.tela.ficha.dias, +dataset.v) }); },
    'guarda-habito'() {
      const falta = faltaNoHabito(estado.tela.ficha);
      if (falta) {
        mostraAviso(falta);
        if (estado.tela.ficha.dias.length) document.getElementById('nome-do-habito')?.focus();
      } else if (estado.tela.id) salva(estado.tela);
      else cria(estado.tela.ficha);
    },
    /** O botão leva o dia e o que ele faz: na virada do dia ou com outra aba aberta, vale o que a pessoa viu. */
    'marca-ontem'({ dataset }) {
      marcaHabito(dataset.d, estado.tela.id, dataset.v === '1');
      desenhaTela();
    },
    'pausa-habito'({ dataset }) { pausa(dataset.v === '1'); },
  },
  /** Sem redesenhar: quem está escrevendo não perde o campo. */
  aoEscrever: { 'nome-do-habito'({ value }) { if (estado.tela.ficha) estado.tela.ficha = { ...estado.tela.ficha, nome: value }; } },
};

/** A pergunta antes de apagar, com a pausa como saída. */
export const apagaOHabito = {
  nome: 'apaga-habito',
  desenha: (mostrando) => desenhaPergunta(habitoAberto(mostrando)),
  abre: () => ({}),
  vale: ({ caderno, tela }) => tela.nome === 'habito' && Boolean(habitoAberto({ caderno, tela })),
  aoTocar: {
    'apaga-habito'() { abreFolha('apaga-habito'); },
    'pausa-em-vez'() {
      fechaFolha();
      pausa(true);
    },
    'apaga-de-vez'() {
      const { id, de } = estado.tela;
      apagaHabito(id);
      estado.folha = null;
      vaiComCalma(de);
      mostraAviso('Hábito apagado.');
    },
  },
};
