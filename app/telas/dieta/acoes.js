import { confirmaToque } from '../../casca/confirma.js';
import { desenha as desenhaTela } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { vaiPara } from '../../casca/navegacao.js';
import { seguraToques } from '../../casca/toque-seguido.js';
import { comecaASeguir, guardaDieta, paraDeSeguir } from '../../dados/dieta.js';
import { REFEICOES, comidaLigada } from '../../nucleo/comida.js';
import { listasDaDieta, mudouNaLista, separaAlimentos, temAlimento } from '../../nucleo/dieta.js';
import { mostraAviso } from '../../pecas/aviso.js';
import { desenha, desenhaPor } from './tela.js';

/** Quem veio da comida volta para o mesmo dia e a mesma refeição, sem o que estava marcando: a lista pode ter mudado. */
const deOnde = () => (estado.tela.nome === 'comida' ? { ...estado.tela, fichas: {}, outra: null, anotou: null } : { nome: 'comida' });
const abre = () => vaiPara({ nome: 'dieta', de: deOnde() });

function sai() {
  vaiPara(estado.tela.de ?? { nome: 'comida' });
  seguraToques();
}

const mudou = ({ listas, antes }) => mudouNaLista(listas, antes).length > 0;
/** Quem mexeu na lista e não guardou confirma antes de sair dela. */
const podeSair = (botao) => !mudou(estado.tela) || confirmaToque(botao, 'Sair sem guardar?');

function mudaLista(muda) {
  const { listas, refeicao } = estado.tela;
  estado.tela = { ...estado.tela, listas: { ...listas, [refeicao]: muda(listas[refeicao]) } };
}

/** Só a comida ligada tem dieta. Enquanto a pessoa não mexe, a lista acompanha a que está guardada. */
function preparaListas({ caderno, tela }) {
  if (!comidaLigada(caderno)) return { nome: 'hoje' };
  const guardadas = listasDaDieta(caderno);
  if (tela.listas && (mudou(tela) || !mudouNaLista(guardadas, tela.antes).length)) return null;
  return { texto: '', ...tela, refeicao: tela.refeicao ?? tela.de?.refeicao ?? REFEICOES[0].id, listas: guardadas, antes: guardadas };
}

/** tela.de é de onde a pessoa veio. tela.antes são as listas guardadas quando ela começou a mexer. */
export const dieta = {
  nome: 'dieta',
  desenha,
  antes: preparaListas,
  aoTocar: {
    'abre-dieta': abre,
    /** Quem já teve uma dieta volta a seguir na hora, com a lista como estava. */
    'ja-sigo-dieta'() {
      if (temAlimento(listasDaDieta(estado.caderno))) comecaASeguir();
      abre();
      seguraToques();
    },
    'refeicao-da-dieta'({ dataset }) {
      estado.tela = { ...estado.tela, refeicao: dataset.v, texto: '' };
      desenhaTela();
    },
    'tira-alimento'({ dataset }) {
      mudaLista((alimentos) => alimentos.filter((_, i) => i !== +dataset.i));
      desenhaTela();
    },
    'guarda-dieta'() {
      const { listas, antes } = estado.tela;
      if (!temAlimento(listas)) {
        mostraAviso('Põe pelo menos um alimento.');
        return;
      }
      guardaDieta(listas, antes);
      sai();
      mostraAviso('Dieta guardada.');
    },
    'para-de-seguir'(botao) {
      if (!podeSair(botao)) return;
      paraDeSeguir();
      sai();
      mostraAviso('Sua lista continua guardada.');
    },
    'sai-da-dieta'(botao) { if (podeSair(botao)) sai(); },
  },
};

export const dietaPor = {
  nome: 'dieta-por',
  desenha: desenhaPor,
  antes: preparaListas,
  aoTocar: {
    'poe-alimentos'() { vaiPara({ ...estado.tela, nome: 'dieta-por' }); },
    'volta-para-a-dieta'() { vaiPara({ ...estado.tela, nome: 'dieta' }); },
    'junta-alimentos'() {
      const novos = separaAlimentos(estado.tela.texto);
      if (!novos.length) {
        mostraAviso('Escreve pelo menos um alimento.');
        return;
      }
      mudaLista((alimentos) => [...alimentos, ...novos]);
      vaiPara({ ...estado.tela, nome: 'dieta', texto: '' });
      seguraToques();
    },
  },
  /** Sem redesenhar: quem está escrevendo não perde o campo. */
  aoEscrever: { alimentos({ value }) { estado.tela = { ...estado.tela, texto: value }; } },
};
