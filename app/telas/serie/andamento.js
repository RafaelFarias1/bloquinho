// A série andando: começar, descansar, voltar, terminar e sair. O relógio do descanso e do cardio também mora aqui.
import { avisa, liberaAvisos } from '../../celular/avisos.js';
import { seguraTelaAcesa, soltaTelaAcesa } from '../../celular/tela-acesa.js';
import { desenha } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { vaiPara } from '../../casca/navegacao.js';
import { apagaRascunho, guardaRascunho } from '../../dados/rascunho.js';
import { comecaRodada, desfazRodadaVazia } from '../../dados/rodadas.js';
import { relogio } from '../../nucleo/datas.js';
import { emDeload } from '../../nucleo/deload.js';
import { planoDeHoje, precisaPreparar } from '../../nucleo/plano.js';
import { configuracao, unidadeDe } from '../../nucleo/tecnicas.js';
import { exercicioDe } from '../../nucleo/treinos.js';
import { arcoDoAnel } from './anel.js';
import { ACABANDO, tempoQueFalta } from './descanso.js';

const UM_MINUTO = 60000;
let batida = null;

export const exercicioDaVez = () => estado.serie && exercicioDe(estado.caderno, estado.serie.wid, estado.serie.eid);
export const configuracaoDaVez = () => configuracao(exercicioDaVez(), estado.serie.leve);
const avisaDaSerie = (momento, dados) => avisa(momento, estado.caderno.settings, dados);

export function noCronometro() {
  const exercicio = exercicioDaVez();
  return Boolean(exercicio) && configuracao(exercicio).mode === 'time' && estado.serie.phase === 'work';
}

/** Toda mudança na série fica no aparelho antes de aparecer na tela. */
export function guardaEDesenha() {
  guardaRascunho(estado.serie);
  desenha();
}

/** Cada fase começa do alto da tela. */
export function mudaFase(phase) {
  Object.assign(estado.serie, { phase, phaseAt: Date.now() });
  window.scrollTo(0, 0);
}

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

/** O número e o anel mudam juntos, uma vez por segundo. */
function escreve({ tempo, parte }) {
  const numero = document.getElementById('tempo'), arco = document.getElementById('arco');
  if (!numero || !arco || numero.textContent === tempo) return;
  numero.textContent = tempo;
  arco.style.strokeDasharray = arcoDoAnel(parte);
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
  escreve({ tempo: tempoQueFalta(falta), parte: falta / serie.restMs });
  document.getElementById('anel')?.classList.toggle('is-acabando', segundos <= ACABANDO);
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
  guardaEDesenha();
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
  avisaDaSerie('volta', { n, ultimo: n === cfg.blocks && (cfg.lastMax || cfg.mode === 'count'), unidade: unidadeDe(cfg) });
  guardaEDesenha();
}

/** Vai para o exercício feito. calado é para quem só está anotando, sem cronômetro. */
export function termina(calado = false) {
  const { serie } = estado, cfg = configuracaoDaVez();
  paraRelogio();
  if (cfg.mode === 'time' && serie.phase === 'work') serie.minutes = Math.max(1, Math.round((Date.now() - serie.phaseAt) / UM_MINUTO));
  mudaFase('done');
  serie.ask = null;
  if (!calado) avisaDaSerie('acabou', { unidade: unidadeDe(cfg) });
  guardaEDesenha();
}

export function marcaBloco(reps) {
  const { serie } = estado;
  serie.reps.push(reps);
  serie.loads?.push(serie.load ?? null);
}

export const preparaContagem = (cfg) => Object.assign(estado.serie, { reps: [], loads: cfg.mode === 'sets' ? [] : undefined, goalHit: false });

/** Começa a primeira série com a carga que está na série. Quem chama desenha. */
export function comecaSerie() {
  const cfg = configuracaoDaVez();
  preparaContagem(cfg);
  liberaAvisos();
  seguraTelaAcesa();
  mudaFase('work');
  if (cfg.mode === 'time') avisaDaSerie('cronometro');
  else avisaDaSerie('comeca', { n: 1, ultimo: cfg.blocks === 1, unidade: unidadeDe(cfg) });
  guardaRascunho(estado.serie);
}

/** Vai direto para a série, com a carga sugerida, ou para o preparo. Começa a rodada, se não tiver uma aberta. O exercício que começa leve acaba leve. */
export function abreSerie(wid, eid) {
  const exercicio = exercicioDe(estado.caderno, wid, eid);
  if (!exercicio) return;
  const { rodada, nova } = comecaRodada(wid), { carga } = planoDeHoje(estado.caderno, exercicio);
  const leve = emDeload(estado.caderno, Date.now());
  estado.serie = { wid, eid, sid: rodada.id, newSession: nova, phase: 'ready', phaseAt: Date.now(), load: carga, reps: [], leve };
  if (!precisaPreparar(estado.caderno, exercicio)) comecaSerie();
  vaiPara({ nome: 'serie', wid });
}

/** Fecha a série. Quem chama diz para onde ir. */
export function largaSerie() {
  paraRelogio();
  soltaTelaAcesa();
  estado.serie = null;
  apagaRascunho();
}

/** Saiu sem anotar: se a rodada tinha acabado de começar, desfaz. */
export function saiSemAnotar() {
  const { wid, sid, newSession } = estado.serie;
  if (newSession) desfazRodadaVazia(sid);
  largaSerie();
  vaiPara({ nome: 'treino', wid });
}

/** O celular apaga a tela e para o relógio quando o app sai de vista. */
export function voltouAVista() {
  const { serie, tela } = estado;
  if (document.visibilityState !== 'visible' || tela.nome !== 'serie' || !['work', 'rest'].includes(serie?.phase)) return;
  seguraTelaAcesa();
  bate();
}
