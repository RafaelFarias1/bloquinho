import { confirmaToque } from '../../casca/confirma.js';
import { abreFolha, desenha, desenhaFolha } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { vaiPara } from '../../casca/navegacao.js';
import { seguraToques } from '../../casca/toque-seguido.js';
import { anotaAtividade, apagaAtividade, corrigeAtividade } from '../../dados/rodadas.js';
import { comOutraAtividade, ehJiuJitsu, fichaDaAtividade, fichaEmBranco } from '../../nucleo/atividades.js';
import { andaDistancia, leDistancia, unidadeDaDistancia } from '../../nucleo/distancia.js';
import { limita } from '../../nucleo/numeros.js';
import { rodadaDe } from '../../nucleo/rodadas.js';
import { mostraAviso } from '../../pecas/aviso.js';
import { desenhaJiu } from './jiu.js';
import { desenha as desenhaAtividade, larguraDoCampo } from './tela.js';

const CINCO_MINUTOS = 5;

/** A do jiu-jitsu é uma folha, e as outras são a própria tela. */
const fichaAberta = () => estado.folha ?? estado.tela.ficha;
function muda(dados) {
  Object.assign(fichaAberta(), dados);
  if (estado.folha) desenhaFolha();
  else desenha();
}
const guardaTexto = (campo) => ({ value }) => { const ficha = fichaAberta(); if (ficha) ficha[campo] = value; };

/** De onde a pessoa abriu o "Mais", ou a própria tela, se ela não passou por ele. */
const foraDoMais = (tela) => (tela.nome === 'mais' ? tela.de : tela);
const ondeVolta = () => foraDoMais(estado.tela.nome === 'atividade' ? estado.tela.volta : estado.tela);

function abreFicha(ficha) {
  if (ehJiuJitsu(ficha.atividade)) abreFolha('jiu-jitsu', ficha);
  else vaiPara({ nome: 'atividade', ficha, volta: estado.tela });
}

/** Quem está trocando a atividade continua com o que já preencheu. */
function escolhe(nome) {
  const { ficha, dia } = estado.tela;
  abreFicha(ficha ? comOutraAtividade(ficha, nome) : fichaEmBranco(dia, nome));
  seguraToques();
}

function anota() {
  const ficha = fichaAberta(), volta = ondeVolta();
  if (ficha.sid) corrigeAtividade(ficha);
  else anotaAtividade(ficha);
  estado.folha = null;
  if (volta === estado.tela) desenha();
  else vaiPara(volta);
  seguraToques();
  mostraAviso(ficha.sid ? 'Atividade corrigida.' : 'Anotado no calendário.');
}

/** tela.ficha é o que a pessoa está preenchendo, e tela.volta é a tela de onde ela veio. */
export const atividade = {
  nome: 'atividade',
  desenha: desenhaAtividade,
  momento: ({ tela }) => tela.ficha.atividade,
  /** Pode ter sido apagada em outra aba. */
  antes: ({ caderno, tela }) => (tela.ficha.sid && !rodadaDe(caderno, tela.ficha.sid) ? foraDoMais(tela.volta) : null),
  aoTocar: {
    'escolhe-atividade'({ dataset }) { escolhe(dataset.v); },
    'escolhe-a-escrita'() {
      const nome = estado.tela.outra.texto.trim();
      if (nome) escolhe(nome);
      else {
        mostraAviso('Escreve o que você fez.');
        document.getElementById('fName')?.focus();
      }
    },
    'corrige-atividade'({ dataset }) {
      const rodada = rodadaDe(estado.caderno, dataset.s);
      if (rodada) abreFicha(fichaDaAtividade(rodada));
    },
    'troca-de-atividade'() {
      const ficha = fichaAberta(), de = ondeVolta();
      estado.folha = null;
      vaiPara({ nome: 'mais', dia: ficha.dia, de, ficha });
    },
    'sai-da-atividade'() { vaiPara(estado.tela.volta); },
    'tempo-da-atividade'({ dataset }) { muda({ minutos: limita((fichaAberta().minutos ?? 0) + dataset.d * CINCO_MINUTOS, 5, 600) }); },
    'anda-distancia'({ dataset }) {
      const { metros, atividade: nome } = fichaAberta();
      muda({ metros: andaDistancia(metros, unidadeDaDistancia(nome), +dataset.d) });
    },
    /** Tocar no que já está marcado desmarca: responder não é obrigatório. */
    esforco({ dataset }) { muda({ esforco: fichaAberta().esforco === dataset.v ? null : dataset.v }); },
    'anota-atividade': anota,
    'apaga-atividade'(botao) {
      if (!confirmaToque(botao, 'Apagar mesmo?')) return;
      apagaAtividade(botao.dataset.s);
      desenha();
      mostraAviso('Atividade apagada.');
    },
  },
  /** Sem redesenhar: quem está escrevendo não perde o campo. */
  aoEscrever: {
    'nota-da-atividade': guardaTexto('nota'),
    'distancia-da-atividade'({ value, style }) {
      const ficha = fichaAberta();
      if (ficha) ficha.metros = leDistancia(value, unidadeDaDistancia(ficha.atividade));
      style.width = larguraDoCampo(value);
    },
  },
};

/** Sobe por cima da tela em que a pessoa está: o "Mais" ou o calendário. */
export const jiuJitsu = {
  nome: 'jiu-jitsu',
  desenha: desenhaJiu,
  abre: (ficha) => ({ ...ficha, todosOsGolpes: false }),
  vale: ({ caderno, folha }) => !folha.sid || Boolean(rodadaDe(caderno, folha.sid)),
  aoTocar: {
    kimono({ dataset }) { muda({ kimono: dataset.v === '1' }); },
    rolas({ dataset }) { muda({ rolas: limita(estado.folha.rolas + +dataset.d, 0, 40) }); },
    'todos-os-golpes'() { muda({ todosOsGolpes: true }); },
    golpe({ dataset }) {
      const { golpes } = estado.folha, golpe = dataset.v;
      muda({ golpes: golpes.includes(golpe) ? golpes.filter((outro) => outro !== golpe) : [...golpes, golpe] });
    },
  },
  aoEscrever: { 'outros-golpes': guardaTexto('outrosGolpes') },
};
