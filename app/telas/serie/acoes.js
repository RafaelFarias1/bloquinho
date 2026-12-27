import { liberaAvisos } from '../../celular/avisos.js';
import { calaVoz } from '../../celular/voz.js';
import { confirmaToque, esqueceToque } from '../../casca/confirma.js';
import { desenha } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { TOQUE_SEM_QUERER } from '../../casca/toque-seguido.js';
import { mudaAjustes } from '../../dados/caderno.js';
import { apagaRascunho, guardaRascunho } from '../../dados/rascunho.js';
import { fechaRodadasParadas } from '../../dados/rodadas.js';
import { leNumero, limita } from '../../nucleo/numeros.js';
import { repsProvaveis } from '../../nucleo/registro.js';
import { proximoExercicio, rodadaAberta } from '../../nucleo/rodadas.js';
import { treinoDe, ultimoRegistro } from '../../nucleo/treinos.js';
import {
  abreSerie, acabaDescanso, comecaDescanso, comecaSerie, configuracaoDaVez, exercicioDaVez, guardaEDesenha, ligaRelogio, marcaBloco,
  mudaFase, noCronometro, paraRelogio, preparaContagem, saiSemAnotar, termina,
} from './andamento.js';
import { anotaNoCaderno } from './anota.js';
import { desenha as desenhaSerie, desenhaFolha } from './tela.js';

/** Só o botão grande espera de uma fase para a outra. Depois de Anotar, nenhum toque responde: veja casca/toque-seguido.js. */
const semQuerer = (acao) => (elemento) => {
  if (estado.serie && Date.now() - estado.serie.phaseAt >= TOQUE_SEM_QUERER) acao(elemento);
};

const repsDoBloco = (cfg, i) => (cfg.mode === 'count' ? repsProvaveis(ultimoRegistro(estado.caderno, estado.serie.eid), estado.serie.reps, i) : cfg.reps);

function comecaTreino({ dataset }) {
  fechaRodadasParadas();
  const treino = treinoDe(estado.caderno, dataset.w), proximo = treino && proximoExercicio(estado.caderno, treino, rodadaAberta(estado.caderno, treino.id));
  if (proximo) abreSerie(treino.id, proximo.id);
}

/** Anotar sem cronometrar: o que já foi feito fica, e o que falta vem com as reps do plano e a carga da vez. */
function soAnota() {
  const cfg = configuracaoDaVez();
  if (estado.serie.phase === 'ready') preparaContagem(cfg);
  if (cfg.mode === 'time') Object.assign(estado.serie, { minutes: cfg.goal, km: null });
  else for (let i = estado.serie.reps.length; i < cfg.blocks; i++) marcaBloco(repsDoBloco(cfg, i));
  termina(true);
}

/** A série acabou com estas reps. Falhar num bloco acaba o exercício. Nas séries normais, ainda tem as próximas. */
function acabaBloco(cfg, reps, falhou = false) {
  marcaBloco(reps);
  if (estado.serie.reps.length >= cfg.blocks || (falhou && cfg.mode !== 'sets')) termina();
  else comecaDescanso();
}

function terminaBloco() {
  if (estado.serie.phase !== 'work') return;
  const cfg = configuracaoDaVez();
  liberaAvisos();
  acabaBloco(cfg, repsDoBloco(cfg, estado.serie.reps.length));
}

function desfaz() {
  const { serie } = estado;
  if (!serie?.reps.length) return;
  paraRelogio();
  serie.reps.pop();
  if (serie.loads?.length) serie.load = serie.loads.pop();
  serie.ask = null;
  mudaFase('work');
  guardaEDesenha();
}

function tiraBloco() {
  const { serie } = estado;
  if (serie.reps.length <= 1) return;
  serie.reps.pop();
  serie.loads?.pop();
  serie.ask = null;
  guardaEDesenha();
}

function poeBloco() {
  const { serie } = estado, cfg = configuracaoDaVez();
  if (serie.reps.length >= cfg.blocks) return;
  serie.reps.push(cfg.mode === 'count' ? serie.reps.at(-1) || 1 : cfg.reps);
  serie.loads?.push(serie.loads.at(-1) ?? serie.load ?? null);
  guardaEDesenha();
}

/** Com i, corrige a carga de uma série feita. Sem i, muda a da vez. */
function mudaCarga({ dataset }) {
  const { serie } = estado, { i, d } = dataset, atual = (i == null ? serie.load : serie.loads[i]) ?? 0;
  const nova = Math.max(0, Math.round((atual + parseFloat(d)) * 10) / 10);
  if (i == null) serie.load = nova;
  else serie.loads[i] = nova;
  guardaEDesenha();
}

function mudaSom() {
  const { sound, voice } = estado.caderno.settings, ligado = sound || voice;
  if (ligado) calaVoz();
  else liberaAvisos();
  mudaAjustes({ sound: !ligado, voice: !ligado });
  desenha();
}

/** Fechar a folha também desarma o que ela pediu para confirmar. */
function pergunta(ask) {
  esqueceToque();
  estado.serie.ask = ask;
  desenha();
}

function sai(botao) {
  if (!estado.serie) return;
  const { phase, reps } = estado.serie, perdeAlgo = reps.length > 0 || phase === 'done' || noCronometro();
  if (!perdeAlgo || confirmaToque(botao, 'sai-da-serie', 'Sair sem anotar?')) saiSemAnotar();
}

function escreveNaSerie(muda) {
  if (!estado.serie) return;
  muda(estado.serie);
  guardaRascunho(estado.serie);
}

export const serie = {
  nome: 'serie',
  kilo: true,
  desenha: desenhaSerie,
  folha: desenhaFolha,
  /** Cada fase entra com os seus movimentos. Mudar um número dentro dela não mexe em nada. */
  momento: ({ serie: { eid, phase, reps, ask } }) => [eid, phase, phase === 'done' || reps.length, ask?.nome === 'falha'].join(),
  antes() {
    if (exercicioDaVez()) {
      if (configuracaoDaVez().mode === 'sets') estado.serie.loads ??= estado.serie.reps.map(() => estado.serie.load ?? null);
      return null;
    }
    if (estado.serie) apagaRascunho();
    estado.serie = null;
    return { nome: 'hoje' };
  },
  depois: ligaRelogio,
  aoTocar: {
    'faz-exercicio'({ dataset }) {
      fechaRodadasParadas();
      abreSerie(estado.tela.wid, dataset.e);
    },
    'comeca-treino': comecaTreino,
    'comeca-serie': semQuerer(() => {
      comecaSerie();
      guardaEDesenha();
    }),
    'so-anotar': soAnota,
    terminou: semQuerer(terminaBloco),
    'terminou-tempo': semQuerer(() => { if (noCronometro()) termina(); }),
    falhei() { pergunta({ nome: 'falha' }); },
    'falhei-com'({ dataset }) {
      estado.serie.ask = null;
      acabaBloco(configuracaoDaVez(), +dataset.v, true);
    },
    'abre-mais'() { pergunta({ nome: 'mais' }); },
    'abre-carga'() { pergunta({ nome: 'carga' }); },
    'corrige-serie'({ dataset }) { pergunta({ nome: 'corrige', i: +dataset.i }); },
    'fecha-pergunta'() { pergunta(null); },
    'encerra-serie'() { termina(); },
    desfaz,
    'ja-vou': semQuerer(acabaDescanso),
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
    'anota-exercicio': semQuerer(anotaNoCaderno),
    descarta(botao) { if (confirmaToque(botao, 'descarta', 'Toca de novo pra descartar')) saiSemAnotar(); },
    'sai-da-serie': sai,
    som: mudaSom,
  },
  aoEscrever: {
    carga({ value }) { escreveNaSerie((atual) => { atual.load = leNumero(value); }); },
    'carga-da-serie'({ value, dataset }) { escreveNaSerie((atual) => { if (atual.loads) atual.loads[+dataset.i] = leNumero(value); }); },
    distancia({ value }) { escreveNaSerie((atual) => { atual.km = leNumero(value); }); },
  },
};
