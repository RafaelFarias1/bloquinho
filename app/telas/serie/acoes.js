import { liberaAvisos } from '../../celular/avisos.js';
import { seguraTelaAcesa } from '../../celular/tela-acesa.js';
import { calaVoz } from '../../celular/voz.js';
import { apagaComBorracha } from '../../casca/apaga.js';
import { confirmaToque } from '../../casca/confirma.js';
import { desenha, desenhaNoMesmoCampo } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { mudaAjustes } from '../../dados/caderno.js';
import { apagaRascunho, guardaRascunho } from '../../dados/rascunho.js';
import { leNumero, limita } from '../../nucleo/numeros.js';
import { repsProvaveis } from '../../nucleo/registro.js';
import { unidadeDe } from '../../nucleo/tecnicas.js';
import { treinoDe, ultimoRegistro } from '../../nucleo/treinos.js';
import {
  abreSerie, acabaDescanso, avisaDaSerie, comecaDescanso, configuracaoDaVez, exercicioDaVez, guardaEDesenha, ligaRelogio, marcaBloco,
  mudaFase, noCronometro, paraRelogio, saiSemAnotar, termina,
} from './andamento.js';
import { anotaNoCaderno } from './anota.js';
import { descolaPostIt } from './post-it.js';
import { desenha as desenhaSerie, folhaDaFalha } from './tela.js';

const TOQUE_SEM_QUERER = 400;

/** Dois toques seguidos no post-it valem um. */
const podeTerminar = () => estado.serie?.phase === 'work' && !estado.ocupado && Date.now() - estado.serie.phaseAt >= TOQUE_SEM_QUERER;

const repsDoBloco = (cfg, i) => (cfg.mode === 'count' ? repsProvaveis(ultimoRegistro(estado.caderno, estado.serie.eid), estado.serie.reps, i) : cfg.reps);

/** Zera a contagem e pega a carga que está escrita no campo. */
function preparaSerie(cfg) {
  const { serie } = estado, campo = document.getElementById('loadIn');
  if (campo) serie.load = leNumero(campo.value);
  serie.reps = [];
  serie.loads = cfg.mode === 'sets' ? [] : undefined;
}

function comeca() {
  const cfg = configuracaoDaVez();
  preparaSerie(cfg);
  liberaAvisos();
  seguraTelaAcesa();
  estado.serie.goalHit = false;
  mudaFase('work');
  estado.serie.slap = true;
  if (cfg.mode === 'time') avisaDaSerie('cronometro');
  else avisaDaSerie('comeca', { n: 1, ultimo: cfg.blocks === 1, unidade: unidadeDe(cfg) });
  guardaEDesenha();
  window.scrollTo(0, 0);
}

/** Anotar sem cronometrar: já abre a conferência com o plano preenchido. */
function soAnota() {
  const cfg = configuracaoDaVez();
  preparaSerie(cfg);
  if (cfg.mode === 'time') Object.assign(estado.serie, { minutes: cfg.goal, km: null });
  else for (let i = 0; i < cfg.blocks; i++) marcaBloco(repsDoBloco(cfg, i));
  termina(true);
}

function terminaBloco(postIt) {
  if (!podeTerminar()) return;
  const cfg = configuracaoDaVez(), i = estado.serie.reps.length;
  liberaAvisos();
  descolaPostIt(postIt);
  marcaBloco(repsDoBloco(cfg, i));
  if (i === cfg.blocks - 1) termina();
  else comecaDescanso();
}

function desfaz() {
  const { serie } = estado;
  if (!serie?.reps.length) return;
  paraRelogio();
  const quadrinho = document.querySelectorAll('.blocks .cell')[serie.reps.length - 1];
  apagaComBorracha(quadrinho?.querySelector('.t, .cell-v'), { duracao: 480 }, () => {
    serie.reps.pop();
    if (serie.loads?.length) serie.load = serie.loads.pop();
    mudaFase('work');
    serie.slap = true;
    guardaEDesenha();
  });
}

function tiraBloco(botao) {
  const { serie } = estado;
  if (serie.reps.length <= 1) return;
  apagaComBorracha(botao.closest('.rrow'), { duracao: 480, fecha: true }, () => {
    serie.reps.pop();
    serie.loads?.pop();
    guardaEDesenha();
  });
}

function poeBloco() {
  const { serie } = estado, cfg = configuracaoDaVez();
  if (serie.reps.length >= cfg.blocks) return;
  serie.reps.push(cfg.mode === 'count' ? serie.reps.at(-1) || 1 : cfg.reps);
  serie.loads?.push(serie.loads.at(-1) ?? serie.load ?? null);
  guardaEDesenha();
}

function mudaCarga({ dataset }) {
  const { serie } = estado, campo = document.getElementById('loadIn');
  const atual = leNumero(campo ? campo.value : serie.load) ?? 0;
  serie.load = Math.max(0, Math.round((atual + parseFloat(dataset.d)) * 10) / 10);
  guardaEDesenha();
}

function mudaSom() {
  const { sound, voice } = estado.caderno.settings, ligado = sound || voice;
  if (ligado) calaVoz();
  else liberaAvisos();
  mudaAjustes({ sound: !ligado, voice: !ligado });
  desenha();
}

function mudaPergunta(ask) {
  estado.serie.ask = ask;
  desenha();
}

function escreveNaSerie(muda) {
  if (!estado.serie) return;
  muda(estado.serie);
  guardaRascunho(estado.serie);
}

export const serie = {
  nome: 'serie',
  desenha: desenhaSerie,
  folha: (tudo) => (tudo.serie?.ask ? folhaDaFalha(tudo) : null),
  antes() {
    if (exercicioDaVez()) {
      if (configuracaoDaVez().mode === 'sets') estado.serie.loads ??= estado.serie.reps.map(() => estado.serie.load ?? null);
      return null;
    }
    if (estado.serie) apagaRascunho();
    estado.serie = null;
    return { nome: 'caderno' };
  },
  /** As animações rodam uma vez só: o próximo desenho já vem parado. */
  depois() {
    Object.assign(estado.serie, { animIdx: -1, slap: false, fresh: false });
    ligaRelogio();
  },
  aoTocar: {
    'faz-exercicio'({ dataset }) { abreSerie(estado.tela.wid, dataset.e); },
    'comeca-treino'() {
      const treino = treinoDe(estado.caderno, estado.tela.wid);
      if (treino?.exercises.length) abreSerie(treino.id, treino.exercises[0].id);
    },
    'comeca-serie': comeca,
    'so-anotar': soAnota,
    terminou: terminaBloco,
    'terminou-tempo'(postIt) {
      if (!podeTerminar()) return;
      descolaPostIt(postIt);
      termina();
    },
    falhei() { mudaPergunta('fail'); },
    'nao-falhei'() { mudaPergunta(null); },
    'falhei-com'({ dataset }) {
      marcaBloco(+dataset.v);
      termina();
    },
    'encerra-serie'() { termina(); },
    desfaz,
    'ja-vou': acabaDescanso,
    'muda-rep'({ dataset }) {
      const { reps } = estado.serie, i = +dataset.i;
      reps[i] = limita((reps[i] || 0) + +dataset.d, 0, 99);
      guardaEDesenha();
    },
    'muda-minuto'({ dataset }) {
      estado.serie.minutes = limita((estado.serie.minutes || 0) + +dataset.d, 1, 600);
      guardaEDesenha();
    },
    'muda-carga': mudaCarga,
    'tira-bloco': tiraBloco,
    'poe-bloco': poeBloco,
    'anota-exercicio': anotaNoCaderno,
    descarta(botao) {
      if (!confirmaToque(botao, 'descarta', 'toca de novo pra descartar')) return;
      apagaComBorracha(document.querySelector('.stage'), { duracao: 700 }, saiSemAnotar);
    },
    'sai-da-serie'(botao) {
      if (!estado.serie) return; // tocou duas vezes enquanto a folha virava
      const { phase, reps } = estado.serie, perdeAlgo = phase !== 'ready' && (reps.length > 0 || noCronometro());
      if (perdeAlgo && !confirmaToque(botao, 'sai-da-serie', 'sair sem anotar?')) return;
      saiSemAnotar();
    },
    som: mudaSom,
  },
  aoEscrever: {
    carga({ value }) { escreveNaSerie((atual) => { atual.load = leNumero(value); }); },
    'carga-da-serie'({ value, dataset }) { escreveNaSerie((atual) => { if (atual.loads) atual.loads[+dataset.i] = leNumero(value); }); },
    distancia({ value }) { escreveNaSerie((atual) => { atual.km = leNumero(value); }); },
  },
  aoMudar: { 'carga-da-serie': desenhaNoMesmoCampo, distancia: desenhaNoMesmoCampo },
};
