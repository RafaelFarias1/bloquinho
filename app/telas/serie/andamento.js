// A série andando: começar, descansar, voltar, terminar e sair. O relógio do descanso e do cardio também mora aqui.
import { avisa } from '../../celular/avisos.js';
import { seguraTelaAcesa, soltaTelaAcesa } from '../../celular/tela-acesa.js';
import { desenha } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { vaiPara } from '../../casca/navegacao.js';
import { apagaRascunho, guardaRascunho } from '../../dados/rascunho.js';
import { comecaRodada, desfazRodadaVazia } from '../../dados/rodadas.js';
import { relogio } from '../../nucleo/datas.js';
import { planoDeHoje } from '../../nucleo/plano.js';
import { configuracao, unidadeDe } from '../../nucleo/tecnicas.js';
import { exercicioDe } from '../../nucleo/treinos.js';
import { deslocaAnel } from './anel.js';

const UM_MINUTO = 60000;
let batida = null;

export const exercicioDaVez = () => estado.serie && exercicioDe(estado.caderno, estado.serie.wid, estado.serie.eid);
export const configuracaoDaVez = () => configuracao(exercicioDaVez());
export const avisaDaSerie = (momento, dados) => avisa(momento, estado.caderno.settings, dados);

export function noCronometro() {
  const exercicio = exercicioDaVez();
  return Boolean(exercicio) && configuracao(exercicio).mode === 'time' && estado.serie.phase === 'work';
}

/** Toda mudança na série fica no aparelho antes de aparecer na tela. */
export function guardaEDesenha() {
  guardaRascunho(estado.serie);
  desenha();
}

export const mudaFase = (phase) => Object.assign(estado.serie, { phase, phaseAt: Date.now() });

export function paraRelogio() {
  clearInterval(batida);
  batida = null;
}

/** Liga o relógio se a fase precisa dele e ele ainda não está batendo. */
export function ligaRelogio() {
  if (batida || !(estado.serie.phase === 'rest' || noCronometro())) return;
  batida = setInterval(bate, 100);
  bate();
}

function escreve({ tempo, parte }) {
  const numero = document.getElementById('count'), anel = document.getElementById('ringFg');
  if (numero && numero.textContent !== tempo) numero.textContent = tempo;
  if (anel) anel.style.strokeDashoffset = deslocaAnel(parte);
}

function bate() {
  if (noCronometro()) bateCronometro();
  else if (estado.serie?.phase === 'rest') bateDescanso();
  else paraRelogio();
}

function bateDescanso() {
  const { serie } = estado, falta = serie.restEnd - Date.now(), segundos = Math.ceil(falta / 1000);
  if (falta <= 0) {
    acabaDescanso();
    return;
  }
  escreve({ tempo: String(segundos), parte: falta / serie.restMs });
  document.getElementById('timer')?.classList.toggle('hot', segundos <= 3);
  if (segundos === serie.lastSec) return;
  if (serie.lastSec != null && segundos <= 3) avisaDaSerie('faltaPouco');
  serie.lastSec = segundos;
}

function bateCronometro() {
  const { serie } = estado, passou = Date.now() - serie.phaseAt, meta = configuracaoDaVez().goal * UM_MINUTO;
  escreve({ tempo: relogio(passou), parte: Math.min(1, passou / meta) });
  if (serie.goalHit || passou < meta) return;
  serie.goalHit = true;
  avisaDaSerie('meta');
  document.getElementById('timer')?.classList.add('met');
  guardaRascunho(serie);
}

export function comecaDescanso() {
  const descanso = configuracaoDaVez().rest * 1000;
  mudaFase('rest');
  Object.assign(estado.serie, { restMs: descanso, restEnd: Date.now() + descanso, lastSec: null });
  avisaDaSerie('descansa');
  paraRelogio();
  guardaEDesenha();
}

export function acabaDescanso() {
  paraRelogio();
  const cfg = configuracaoDaVez(), n = estado.serie.reps.length + 1;
  mudaFase('work');
  estado.serie.slap = true;
  avisaDaSerie('volta', { n, ultimo: n === cfg.blocks && (cfg.lastMax || cfg.mode === 'count'), unidade: unidadeDe(cfg) });
  guardaEDesenha();
}

/** Vai para a conferência. calado é para quem só está anotando, sem cronômetro. */
export function termina(calado = false) {
  const { serie } = estado, cfg = configuracaoDaVez();
  paraRelogio();
  if (cfg.mode === 'time' && serie.phase === 'work') serie.minutes = Math.max(1, Math.round((Date.now() - serie.phaseAt) / UM_MINUTO));
  mudaFase('done');
  Object.assign(serie, { ask: null, fresh: true });
  if (!calado) avisaDaSerie('acabou', { unidade: unidadeDe(cfg) });
  guardaEDesenha();
  window.scrollTo(0, 0);
}

export function marcaBloco(reps) {
  const { serie } = estado;
  serie.reps.push(reps);
  serie.loads?.push(serie.load ?? null);
  serie.animIdx = serie.reps.length - 1;
}

/** Tocar para fazer um exercício começa a rodada, se não tiver uma aberta. */
export function abreSerie(wid, eid) {
  const exercicio = exercicioDe(estado.caderno, wid, eid);
  if (!exercicio) return;
  const { rodada, nova } = comecaRodada(wid), { carga } = planoDeHoje(estado.caderno, exercicio);
  estado.serie = { wid, eid, sid: rodada.id, newSession: nova, phase: 'ready', phaseAt: Date.now(), load: carga, reps: [], animIdx: -1 };
  vaiPara({ nome: 'serie', wid });
}

/** Fecha a série e volta para o treino. */
export function largaSerie() {
  const { wid } = estado.serie;
  paraRelogio();
  soltaTelaAcesa();
  estado.serie = null;
  apagaRascunho();
  vaiPara({ nome: 'treino', wid });
}

/** Saiu sem anotar: se a rodada tinha acabado de começar, desfaz. */
export function saiSemAnotar() {
  if (estado.serie.newSession) desfazRodadaVazia(estado.serie.sid);
  largaSerie();
}

/** O celular apaga a tela e para o relógio quando o app sai de vista. */
export function voltouAVista() {
  const { serie, tela } = estado;
  if (document.visibilityState !== 'visible' || tela.nome !== 'serie' || !['work', 'rest'].includes(serie?.phase)) return;
  seguraTelaAcesa();
  bate();
}
