// O caderno aberto: a pessoa, os treinos, as rodadas, os registros e os ajustes.
// Cada conta tem o próprio caderno no aparelho.
// workouts, logs, sessions e settings são os nomes guardados, por isso não mudam.
import { daRodadaAosAntigos } from '../nucleo/fechamento.js';
import { treinoDeExemplo } from '../nucleo/treinos.js';
import { NOMES, apaga, guarda, leObjeto, pedeParaNaoLimpar } from './aparelho.js';
import { novoId } from './novo-id.js';

const AJUSTES = { sound: true, voice: true, hideHow: false, seeded: false, theme: 'auto' };
const emBranco = () => ({ workouts: [], logs: [], sessions: [], settings: { ...AJUSTES } });
const porData = (a, b) => a.ts - b.ts;

export const caderno = { pessoa: null, ...emBranco() };

let aoSalvar = () => {}, aoFalhar = () => {};
/** salvou roda depois de cada mudança, para subir à conta. falhou roda se o aparelho não deixou guardar. */
export function quandoSalvar(salvou, falhou) {
  aoSalvar = salvou;
  aoFalhar = falhou;
}

export function abreCaderno(pessoa) {
  Object.assign(caderno, emBranco(), { pessoa });
  const guardado = leObjeto(NOMES.caderno(pessoa.id));
  if (!guardado) return;
  try {
    caderno.workouts = guardado.workouts || [];
    caderno.logs = (guardado.logs || []).sort(porData);
    caderno.sessions = guardado.sessions || [];
    caderno.settings = { ...caderno.settings, ...guardado.settings };
    daRodadaAosAntigos(caderno, Date.now());
  } catch {
    // caderno estragado no aparelho não impede o app de abrir
  }
}

export const fechaCaderno = () => Object.assign(caderno, emBranco(), { pessoa: null });

export function salva() {
  if (!caderno.pessoa) return;
  const { workouts, logs, sessions, settings } = caderno;
  if (!guarda(NOMES.caderno(caderno.pessoa.id), { workouts, logs, sessions, settings })) aoFalhar();
  aoSalvar();
  pedeParaNaoLimpar();
}

/** Mudança feita pela pessoa: o caderno deixa de ser o de uma conta nova. */
export function salvaMudanca() {
  caderno.settings.seeded = true;
  salva();
}

export function guardaRegistro(registro) {
  caderno.logs.push(registro);
  caderno.logs.sort(porData);
}

/** Recebe só os que mudaram: { theme: 'dark' }. */
export function mudaAjustes(ajustes) {
  Object.assign(caderno.settings, ajustes);
  salvaMudanca();
}

const novos = (doAparelho, daConta) => {
  const conhecidos = new Set(daConta.map(({ id }) => id));
  return (doAparelho || []).filter(({ id }) => !conhecidos.has(id));
};

/** O caderno de antes do login vai para a primeira conta que entrar neste aparelho. Diz se trouxe algo. */
export function trazDeAntesDaConta(contaVazia) {
  const antigo = leObjeto(NOMES.antesDaConta);
  if (!antigo) return false;
  if (guarda(NOMES.antesDaContaLevado, antigo)) apaga(NOMES.antesDaConta);
  const registros = antigo.logs || [];
  if (!antigo.seeded && !registros.length) return false; // só tinha o treino de exemplo
  const treinos = novos(antigo.workouts, caderno.workouts).filter((treino) => contaVazia || !treino.example);
  caderno.workouts.push(...treinos);
  caderno.logs.push(...novos(registros, caderno.logs));
  caderno.logs.sort(porData);
  caderno.sessions.push(...novos(antigo.sessions, caderno.sessions));
  if (contaVazia) caderno.settings = { ...caderno.settings, ...antigo.settings };
  caderno.settings.seeded = true;
  daRodadaAosAntigos(caderno, Date.now());
  return Boolean(treinos.length || registros.length);
}

/** Conta nova começa com um treino de exemplo. Diz se pôs. */
export function poeExemploSeVazio() {
  if (caderno.workouts.length || caderno.logs.length || caderno.settings.seeded) return false;
  caderno.workouts = [treinoDeExemplo(novoId)];
  return true;
}
