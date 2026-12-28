import { desenha as desenhaTela } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { vaiPara } from '../../casca/navegacao.js';
import { rodadaDe } from '../../nucleo/rodadas.js';
import { desenha } from './tela.js';

/**
 * tela.dia é o dia em que a atividade entra, e tela.de é para onde a pessoa volta. Quem escolhe a atividade é a tela atividade.
 * tela.ficha é a que está trocando de atividade, se é isso. tela.outra é o nome que a pessoa está escrevendo em "Fiz outra coisa": { texto }.
 */
export const mais = {
  nome: 'mais',
  desenha,
  momento: ({ tela }) => Boolean(tela.outra),
  /** A atividade que ela está corrigindo pode ter sido apagada em outra aba. */
  antes: ({ caderno, tela }) => (tela.ficha?.sid && !rodadaDe(caderno, tela.ficha.sid) ? tela.de : null),
  aoTocar: {
    'nova-atividade'({ dataset }) { vaiPara({ nome: 'mais', dia: dataset.d, de: estado.tela }); },
    'sai-das-atividades'() { vaiPara(estado.tela.de); },
    'fiz-outra-coisa'() { vaiPara({ ...estado.tela, outra: { texto: estado.tela.ficha?.atividade ?? '' } }); },
    'volta-para-as-atividades'() {
      estado.tela = { ...estado.tela, outra: null };
      desenhaTela();
    },
  },
  /** Sem redesenhar: quem está escrevendo não perde o campo. */
  aoEscrever: { 'nome-da-atividade'({ value }) { if (estado.tela.outra) estado.tela.outra.texto = value; } },
};
