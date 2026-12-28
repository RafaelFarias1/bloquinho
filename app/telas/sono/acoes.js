import { confirmaToque } from '../../casca/confirma.js';
import { abreFolha, desenha, desenhaFolha } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { vaiPara } from '../../casca/navegacao.js';
import { telaDoSonoAberto } from '../../casca/sono-aberto.js';
import { seguraToques } from '../../casca/toque-seguido.js';
import { andaHoraDeAcordar, andaMetaDoSono, anotaSono, apagaSonos, corrigeSono, vaiDormir } from '../../dados/sono.js';
import { fichaDoSono, horasDaFicha, respostaDaFicha } from '../../nucleo/ficha-do-sono.js';
import { COCHILO, MINUTO, andaCochilo, horaDeAcordar, noMinuto, planoDoSono, proximaVez, sonoLigado } from '../../nucleo/hora-de-dormir.js';
import { mostraAviso } from '../../pecas/aviso.js';
import { desenhaFicha, resultado } from './ficha.js';
import { desenha as desenhaSono, desenhaMeta } from './tela.js';

const daFolha = ({ id }) => {
  const sono = id && estado.caderno.sonos[id];
  return sono && !sono.apagado ? { id, ...sono } : null;
};

/** tela.cochilo são os minutos do cochilo, se a pessoa mudou. */
export const sono = {
  nome: 'sono',
  desenha: desenhaSono,
  /** Quem está preenchendo uma folha não a perde se outro aparelho marcar a hora de deitar: a tela Dormindo espera. */
  antes({ caderno, tela, folha }) {
    if (!sonoLigado(caderno)) return { nome: 'hoje' };
    return (!folha && telaDoSonoAberto(caderno)) || (tela.plano ? null : { ...tela, plano: planoDoSono(caderno, Date.now()) });
  },
  aoTocar: {
    'abre-sono'() { vaiPara({ nome: 'sono' }); },
    'anda-hora-de-acordar'({ dataset }) {
      andaHoraDeAcordar(+dataset.d);
      desenha();
    },
    'anda-cochilo'({ dataset }) {
      estado.tela = { ...estado.tela, cochilo: andaCochilo(estado.tela.cochilo ?? COCHILO, +dataset.d) };
      desenha();
    },
    /** Também é o botão da tela Hoje de noite. data-n são os minutos do cochilo. O "Acordei!" não ouve um segundo toque sem querer. */
    'vai-dormir'({ dataset }) {
      const agora = Date.now();
      vaiDormir(dataset.n ? noMinuto(agora) + dataset.n * MINUTO : proximaVez(horaDeAcordar(estado.caderno), agora));
      vaiPara({ nome: 'dormindo' });
      seguraToques();
    },
  },
};

export const metaDoSono = {
  nome: 'meta-do-sono',
  desenha: desenhaMeta,
  abre: () => ({}),
  vale: ({ tela }) => tela.nome === 'sono',
  aoTocar: {
    'abre-meta-do-sono'() { abreFolha('meta-do-sono'); },
    /** Também é o contador do plano da meta. */
    'anda-meta-do-sono'({ dataset }) {
      andaMetaDoSono(+dataset.d);
      desenha();
    },
  },
};

/** Muda só o total, sem redesenhar a folha: quem está escrevendo a hora não perde o campo. */
const escreve = (nome) => ({ value }) => {
  const { folha } = estado;
  if (folha?.nome !== 'ficha-do-sono') return;
  Object.assign(folha, { [nome]: value, erro: '' });
  document.getElementById('resultado-do-sono').innerHTML = resultado(folha, daFolha(folha), Date.now());
};

function muda(dados) {
  Object.assign(estado.folha, dados);
  desenhaFolha();
}

function anota() {
  const { folha } = estado, antes = daFolha(folha), horas = horasDaFicha(folha, antes, Date.now());
  if (folha.id && !antes) {
    desenha(); // apagado em outro aparelho com a folha aberta: ela fecha, e ele não volta
    return;
  }
  if (horas.erro) {
    muda({ erro: horas.erro });
    return;
  }
  if (antes) corrigeSono(folha.id, horas, respostaDaFicha(folha, antes));
  else anotaSono(horas, folha.como);
  estado.folha = null;
  desenha();
  mostraAviso(antes ? 'Sono corrigido.' : 'Sono anotado.');
}

export const fichaDeSono = {
  nome: 'ficha-do-sono',
  desenha: (mostrando) => desenhaFicha({ ...mostrando, sono: daFolha(mostrando.folha) }),
  /** Com id, corrige um sono já anotado. Sem, anota um esquecido. */
  abre({ id = null }) {
    const antes = daFolha({ id });
    return id && !antes ? null : fichaDoSono(antes);
  },
  vale: ({ tela, folha }) => tela.nome === 'sono' && (!folha.id || Boolean(daFolha(folha))),
  aoTocar: {
    'ja-dormi'() { abreFolha('ficha-do-sono', {}); },
    'corrige-sono'({ dataset }) { abreFolha('ficha-do-sono', { id: dataset.s }); },
    'dia-do-sono'({ dataset }) { muda({ dia: dataset.d, erro: '' }); },
    'marca-como-acordou'({ dataset }) { muda({ como: estado.folha.como === dataset.v ? null : dataset.v }); },
    'anota-sono': anota,
    'apaga-sono'(botao) {
      if (!confirmaToque(botao, 'Apagar mesmo?')) return;
      apagaSonos([estado.folha.id]);
      estado.folha = null;
      desenha();
      mostraAviso('Sono apagado.');
    },
  },
  aoEscrever: { 'hora-que-deitou': escreve('deitou'), 'hora-que-acordou': escreve('acordou') },
};
