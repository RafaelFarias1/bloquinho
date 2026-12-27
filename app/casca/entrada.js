// Entrar e sair da conta, e trazer o que está nela.
import { NOMES, apaga } from '../dados/aparelho.js';
import { abreCaderno, caderno, fechaCaderno, poeExemploSeVazio, salva, trazDeAntesDaConta } from '../dados/caderno.js';
import { nuvem, troca } from '../dados/conta.js';
import { apagaRascunho, leRascunho } from '../dados/rascunho.js';
import { daRodadaAosAntigos } from '../nucleo/fechamento.js';
import { soltaTelaAcesa } from '../celular/tela-acesa.js';
import { mostraAviso } from '../pecas/aviso.js';
import { situacaoDaTroca } from '../pecas/troca.js';
import { desenha, desenhaSemAtropelar } from './desenho.js';
import { entradaEmBranco, estado } from './estado.js';
import { vaiPara } from './navegacao.js';

const UM_MINUTO = 60e3;
let buscando = false, aoEntrar = () => {};

/** Roda quando o caderno abre, com a primeira tela já na página. */
export const quandoEntrar = (funcao) => { aoEntrar = funcao; };

function mostraTroca(situacao) {
  estado.troca = situacao;
  const linha = document.getElementById('syncStatus');
  if (linha) linha.textContent = situacaoDaTroca(situacao);
}

export async function entraNoCaderno({ id, email }) {
  if (caderno.pessoa?.id === id) {
    if (estado.tela.nome === 'entrar') vaiPara({ nome: 'caderno' });
    return;
  }
  abreCaderno({ id, email: email || '' });
  troca.comeca(id, caderno, mostraTroca);
  estado.serie = leRascunho();
  estado.tela = estado.serie ? { nome: 'serie', wid: estado.serie.wid } : { nome: 'caderno' };
  desenha();
  aoEntrar();
  await buscaDaConta(true);
}

async function buscaDaConta(primeira) {
  if (!caderno.pessoa || buscando) return;
  buscando = true;
  const { id } = caderno.pessoa;
  try {
    const { ok, mudou, contaVazia } = await troca.busca();
    if (caderno.pessoa?.id !== id) return;
    if (ok) juntaComOAparelho(mudou, primeira, contaVazia);
    else if (primeira && !caderno.workouts.length && !caderno.logs.length) mostraAviso('Sem internet: seus treinos aparecem quando conectar.');
  } finally {
    buscando = false;
  }
}

function juntaComOAparelho(mudou, primeira, contaVazia) {
  const trouxe = primeira && trazDeAntesDaConta(contaVazia);
  if (trouxe) mostraAviso('Trouxe os treinos deste aparelho pra sua conta.');
  daRodadaAosAntigos(caderno, Date.now());
  const pos = poeExemploSeVazio();
  salva();
  if (mudou || trouxe || pos) desenhaSemAtropelar();
}

export async function saiDaConta(porVontade) {
  if (!caderno.pessoa) return;
  const { id } = caderno.pessoa;
  caderno.pessoa = null; // o aviso de "saiu" do Supabase chega depois e não repete isto
  soltaTelaAcesa();
  estado.serie = null;
  apagaRascunho();
  estado.folha = null;
  troca.para();
  if (porVontade) await nuvem.sai();
  apaga(NOMES.caderno(id));
  troca.esquece(id);
  fechaCaderno();
  estado.entrada = entradaEmBranco();
  desenha();
  mostraAviso(porVontade ? 'Você saiu da conta.' : 'Sua sessão acabou. Entra de novo.');
}

export function abreSenhaNova(erro = '') {
  estado.trocandoSenha = true;
  estado.entrada = { ...entradaEmBranco(), modo: 'senha-nova', erro };
  estado.tela = { nome: 'entrar' };
  desenha();
}

/** O que o Supabase avisa: link de senha, sessão que acabou ou entrada feita em outra aba. */
export function ouveEntrada(evento, sessao) {
  if (evento === 'PASSWORD_RECOVERY') abreSenhaNova();
  else if (evento === 'SIGNED_OUT') saiDaConta(false);
  else if (evento === 'SIGNED_IN' && sessao?.user && !caderno.pessoa && !estado.trocandoSenha && !estado.entrada.ocupada) {
    entraNoCaderno(sessao.user);
  }
}

/** Ao esconder o app, sobe o que falta. Ao voltar, busca o que mudou em outro aparelho. */
export function mudouDeVista() {
  if (!caderno.pessoa) return;
  if (document.visibilityState === 'hidden') troca.sobe(0);
  else if (troca.desdeAUltimaBusca() > UM_MINUTO) buscaDaConta(false);
}
