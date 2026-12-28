import { confirmaToque } from '../../casca/confirma.js';
import { desenha as desenhaTela } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { vaiPara } from '../../casca/navegacao.js';
import { seguraToques } from '../../casca/toque-seguido.js';
import { anotaRefeicao, deixaSemAnotar } from '../../dados/comida.js';
import { ontemDe } from '../../nucleo/agua.js';
import { comidaDoDia, comidaLigada, daParaMudar, queFaltam } from '../../nucleo/comida.js';
import { chaveDoDia } from '../../nucleo/datas.js';
import { respondeuDaDieta } from '../../nucleo/dieta.js';
import { faltaNaFicha, fichaDaRefeicao, marcaDaLista, marcaNoPrato, respostaDaFicha, tiraOutra } from '../../nucleo/ficha-da-comida.js';
import { mostraAviso } from '../../pecas/aviso.js';
import { desenha } from './tela.js';

/** Sem nada anotado, abre na primeira refeição. Senão, na lista do dia. */
const abertura = (caderno, dia, deOntem = false) => ({
  nome: 'comida', dia, deOntem, refeicao: comidaDoDia(caderno, dia).anotadas ? null : queFaltam(caderno, dia)[0].id, fichas: {}, outra: null, anotou: null,
});

/** Enquanto a pessoa não marca nada, a ficha acompanha o que está anotado e a dieta de agora. */
const fichaDaVez = ({ caderno, tela }) => (tela.refeicao ? tela.fichas[tela.refeicao] ?? fichaDaRefeicao(caderno, tela.dia, tela.refeicao) : null);

/** O dia virou com a tela aberta e sem nada no meio: ela passa para hoje. Quem estava marcando termina no dia em que começou, e o título vira o de ontem. */
const ficouParaTras = ({ dia, deOntem, fichas }) => !deOntem && dia !== chaveDoDia(Date.now()) && !Object.keys(fichas).length;

function muda(dados) {
  estado.tela = { ...estado.tela, ...dados };
  desenhaTela();
}
const mudaFicha = (nova) => ({ ...estado.tela.fichas, [estado.tela.refeicao]: nova });
const marca = (como) => ({ dataset }) => muda({ fichas: mudaFicha(como(fichaDaVez(estado), dataset)) });

/** Volta para a lista do dia, também se ele já virou ontem. anotou é a refeição de que o Kilo vai falar. */
function voltaParaALista(anotou) {
  const { [estado.tela.refeicao]: _, ...fichas } = estado.tela.fichas;
  vaiPara({ ...estado.tela, deOntem: estado.tela.dia !== chaveDoDia(Date.now()), refeicao: null, fichas, outra: null, anotou });
  seguraToques();
}

function anota(ficha) {
  const { dia, refeicao } = estado.tela;
  if (!daParaMudar(dia, Date.now())) return desenhaTela(); // a tela ficou aberta até o dia não mudar mais
  anotaRefeicao(dia, refeicao, respostaDaFicha(ficha));
  return voltaParaALista(refeicao);
}

/**
 * tela.dia é hoje ou ontem, e tela.deOntem diz que a pessoa pediu o de ontem. tela.refeicao é a que está aberta, ou null na lista do dia.
 * tela.fichas é o que ela marcou em cada refeição e ainda não anotou. tela.outra é a outra coisa que ela está escrevendo.
 */
export const comida = {
  nome: 'comida',
  desenha: (mostrando) => desenha({ ...mostrando, ficha: fichaDaVez(mostrando) }),
  momento: ({ tela }) => [tela.dia, Boolean(tela.refeicao), Boolean(tela.outra), tela.anotou].join(),
  /** A comida pode ter sido desligada em outro aparelho, e a pergunta da dieta vem antes de tudo. */
  antes({ caderno, tela }) {
    if (!comidaLigada(caderno)) return { nome: 'hoje' };
    if (!respondeuDaDieta(caderno)) return { nome: 'dieta-inicio' };
    if (tela.dia && daParaMudar(tela.dia, Date.now()) && !ficouParaTras(tela)) return null;
    return abertura(caderno, chaveDoDia(Date.now()));
  },
  aoTocar: {
    'abre-comida'() { vaiPara({ nome: 'comida' }); },
    /** Da tela Hoje, com fome, abre já na refeição desta hora. */
    comi({ dataset }) {
      vaiPara({ ...abertura(estado.caderno, chaveDoDia(Date.now())), refeicao: dataset.v });
      seguraToques();
    },
    'comida-de-ontem'() { vaiPara(abertura(estado.caderno, ontemDe(Date.now()), true)); },
    'abre-refeicao'({ dataset }) { vaiPara({ ...estado.tela, refeicao: dataset.v, anotou: null }); },
    'escolhe-refeicao'({ dataset }) { muda({ refeicao: dataset.v }); },
    'como-foi': marca((ficha, { v }) => ({ ...ficha, como: v })),
    'no-prato': marca((ficha, { v }) => marcaNoPrato(ficha, v)),
    'marca-alimento': marca((ficha, { i }) => marcaDaLista(ficha, +i)),
    'anota-refeicao'() {
      const ficha = fichaDaVez(estado), falta = faltaNaFicha(ficha);
      if (falta) mostraAviso(falta);
      else anota(ficha);
    },
    'deixa-sem-anotar'(botao) {
      if (!confirmaToque(botao, 'Apagar mesmo?')) return;
      if (daParaMudar(estado.tela.dia, Date.now())) deixaSemAnotar(estado.tela.dia, estado.tela.refeicao);
      voltaParaALista(null);
      mostraAviso('Ficou sem anotar.');
    },
    'comi-outra-coisa'() {
      const ficha = fichaDaVez(estado), { outra, noLugar } = ficha;
      vaiPara({ ...estado.tela, fichas: mudaFicha(ficha), outra: { texto: outra, noLugar: outra ? noLugar : true } });
    },
    'onde-foi-outra'({ dataset }) { muda({ outra: { ...estado.tela.outra, noLugar: dataset.v === '1' } }); },
    'volta-da-outra'() { vaiPara({ ...estado.tela, outra: null }); },
    'tira-outra-coisa'() { vaiPara({ ...estado.tela, fichas: mudaFicha(tiraOutra(fichaDaVez(estado))), outra: null }); },
    'anota-outra-coisa'() {
      const { texto, noLugar } = estado.tela.outra, outra = texto.trim();
      if (outra) anota({ ...fichaDaVez(estado), outra, noLugar });
      else {
        mostraAviso('Escreve o que você comeu.');
        document.getElementById('outra-comida')?.focus();
      }
    },
  },
  /** Sem redesenhar: quem está escrevendo não perde o campo. */
  aoEscrever: { 'outra-comida'({ value }) { if (estado.tela.outra) estado.tela = { ...estado.tela, outra: { ...estado.tela.outra, texto: value } }; } },
};
