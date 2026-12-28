// O caderno aberto: a pessoa, os treinos, as rodadas, os registros e os ajustes.
// Cada conta tem o próprio caderno no aparelho.
// workouts, logs, sessions e settings são os nomes guardados, por isso não mudam. cuidados, com a água de cada dia, sonos, comidas e marcas, dos hábitos, se guardam à parte: veja cuidados.js, sono.js, comida.js e habitos.js.
// veioTudo diz que este aparelho já tem os cuidados da conta desde o primeiro dia.
import { daRodadaAosAntigos } from '../nucleo/fechamento.js';
import { treinoDeExemplo } from '../nucleo/treinos.js';
import { NOMES, apaga, guarda, leObjeto, pedeParaNaoLimpar } from './aparelho.js';
import { comecaAVer, guardaCaderno, leCaderno, pegaNovidades, temNovidades } from './caderno-guardado.js';
import { novoId } from './novo-id.js';

const AJUSTES = { sound: true, voice: true, hideHow: false, seeded: false, theme: 'auto' };
const emBranco = () => ({ workouts: [], logs: [], sessions: [], settings: { ...AJUSTES }, cuidados: {}, sonos: {}, comidas: {}, marcas: {}, veioTudo: false });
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
  // sem o caderno, a cópia do que está na conta faria o app achar que a pessoa apagou tudo
  if (!leGuardado(pessoa.id)) apaga(NOMES.nuvem(pessoa.id));
  comecaAVer(pessoa.id, caderno);
}

/** Diz se tinha caderno guardado e se deu para ler inteiro. */
function leGuardado(conta) {
  const guardado = leCaderno(conta);
  if (!guardado) return false;
  try {
    caderno.workouts = guardado.workouts;
    caderno.logs = guardado.logs.sort(porData);
    caderno.sessions = guardado.sessions;
    caderno.settings = { ...caderno.settings, ...guardado.settings };
    daRodadaAosAntigos(caderno, Date.now());
    return true;
  } catch {
    return false; // caderno estragado no aparelho não impede o app de abrir
  }
}

export const fechaCaderno = () => Object.assign(caderno, emBranco(), { pessoa: null });

export function salva() {
  if (!caderno.pessoa) return;
  if (!guardaCaderno(caderno.pessoa.id, caderno)) aoFalhar();
  aoSalvar();
  pedeParaNaoLimpar();
}

/** Diz se outra aba guardou algo que esta ainda não mostra. */
export const outraAbaGuardou = () => Boolean(caderno.pessoa) && temNovidades(caderno.pessoa.id, caderno);

/** Traz o que outra aba guardou. espera(novo) diz se ainda não dá. Diz se mudou algo nesta. */
export const recebeDaOutraAba = (espera = () => false) => Boolean(caderno.pessoa) && pegaNovidades(caderno.pessoa.id, caderno, espera);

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
