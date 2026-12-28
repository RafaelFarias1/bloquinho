// Entrar e sair da conta, e trazer o que está nela.
import { guardaAjustesAteVoltar, trazAjustesQueEsperaram } from '../dados/ajustes-que-esperam.js';
import { NOMES, apaga } from '../dados/aparelho.js';
import { abreCaderno, caderno, fechaCaderno, poeExemploSeVazio, recebeDaOutraAba, salva, trazDeAntesDaConta } from '../dados/caderno.js';
import { nuvem, troca, trocaDosCuidados } from '../dados/conta.js';
import { abreCuidados, limpaCuidados } from '../dados/cuidados.js';
import { apagaRascunho, guardaRascunho, leRascunho } from '../dados/rascunho.js';
import { daRodadaAosAntigos } from '../nucleo/fechamento.js';
import { soltaTelaAcesa } from '../celular/tela-acesa.js';
import { mostraAviso } from '../pecas/aviso.js';
import { linhaDaTroca } from '../pecas/troca.js';
import { desenha, desenhaSemAtropelar, escrevendo, esperaParaReceber, mostraCuidados, mostraNovidades, naTelaDosCuidados, quandoDesenhou } from './desenho.js';
import { entradaEmBranco, estado } from './estado.js';
import { vaiPara } from './navegacao.js';

const UM_MINUTO = 60e3, ESPERA_SUBIR = 4000;
/** Onde a pessoa está no meio de algo que a série guardada não pode interromper. */
const NO_MEIO = ['entrar', 'editar'];
/** caderno.pessoa é um objeto novo a cada entrada. Estes dois guardam de qual entrada é a busca e quem confirmou que quer sair. */
let buscando = null, querSair = null;
/** O exercício da série guardada ainda não apareceu no caderno: pode chegar da conta. */
let serieEsperando = false;
let aoEntrar = () => {};

/** Roda quando o caderno abre, com a primeira tela já na página. */
export const quandoEntrar = (funcao) => { aoEntrar = funcao; };

function mostraTroca(situacao) {
  estado.troca = situacao;
  const linha = document.getElementById('syncStatus');
  if (linha) linha.innerHTML = linhaDaTroca(situacao);
}

export async function entraNoCaderno({ id, email }) {
  if (caderno.pessoa?.id === id) {
    if (estado.tela.nome === 'entrar') vaiPara({ nome: 'hoje' });
    return;
  }
  abreCaderno({ id, email: email || '' });
  abreCuidados();
  trazAjustesQueEsperaram();
  troca.comeca(id, caderno, mostraTroca);
  trocaDosCuidados.comeca(id, mostraCuidados);
  estado.serie = leRascunho();
  serieEsperando = !estado.serie;
  estado.tela = estado.serie ? { nome: 'serie', wid: estado.serie.wid } : { nome: 'hoje' };
  estado.chegada = 'buscando';
  desenha();
  aoEntrar();
  await buscaDaConta(true);
}

async function buscaDaConta(primeira) {
  const { pessoa } = caderno;
  if (!pessoa || buscando === pessoa) return;
  buscando = pessoa;
  estado.conferindo = true;
  try {
    const { ok, mudou, contaVazia } = await troca.busca(primeira ? undefined : esperaParaReceber);
    if (caderno.pessoa !== pessoa) return;
    estado.conferindo = false;
    const vazio = !caderno.workouts.length && !caderno.logs.length, esperava = estado.tela.nome === 'hoje' || (vazio && estado.chegada !== 'pronta');
    if (ok || primeira) estado.chegada = ok ? 'pronta' : 'sem-internet';
    if (ok) juntaComOAparelho(mudou || esperava, primeira, contaVazia);
    else {
      if (esperava) desenhaSemAtropelar();
      if (primeira && vazio) mostraAviso('Sem internet: seus treinos aparecem quando conectar.');
    }
  } finally {
    if (buscando === pessoa) {
      buscando = null;
      estado.conferindo = false;
    }
  }
}

function juntaComOAparelho(mudou, primeira, contaVazia) {
  const recebeu = recebeDaOutraAba(primeira ? undefined : esperaParaReceber);
  const trouxe = primeira && !nuvem.deMentira && trazDeAntesDaConta(contaVazia);
  if (trouxe) mostraAviso('Trouxe os treinos deste aparelho pra sua conta.');
  daRodadaAosAntigos(caderno, Date.now());
  const pos = poeExemploSeVazio();
  salva();
  if (!retomaSerie() && (mudou || recebeu || trouxe || pos)) desenhaSemAtropelar();
}

/** Com os treinos da conta no caderno, abre a série que parou no meio. Diz se abriu. */
function retomaSerie() {
  if (estado.serie) serieEsperando = false; // já começou outra
  if (!serieEsperando || NO_MEIO.includes(estado.tela.nome) || estado.folha || escrevendo()) return false;
  serieEsperando = false;
  estado.serie = leRascunho(true);
  if (estado.serie) vaiPara({ nome: 'serie', wid: estado.serie.wid });
  return Boolean(estado.serie);
}

function limpaOAparelho({ id }) {
  apaga(NOMES.caderno(id));
  troca.esquece(id);
}

/** A conta saiu sozinha: o que falta enviar e a série em andamento esperam a mesma conta voltar. */
function guardaAteVoltar(pessoa) {
  if (!troca.faltando()) limpaOAparelho(pessoa);
  guardaRascunho(estado.serie);
}

/** A pessoa confirmou que quer sair: tenta subir o que falta e limpa o aparelho, mesmo que a sessão acabe no meio. */
export async function saiPorVontade() {
  const { pessoa } = caderno;
  querSair = pessoa;
  await Promise.all([troca.faltando() ? troca.sobe(ESPERA_SUBIR) : null, trocaDosCuidados.sobe(ESPERA_SUBIR)]);
  if (caderno.pessoa === pessoa) await saiDaConta();
}

async function saiDaConta() {
  const { pessoa } = caderno;
  if (!pessoa) return;
  const porVontade = querSair === pessoa, porSubir = troca.ajustesPorSubir();
  if (porVontade) apagaRascunho();
  else guardaAteVoltar(pessoa);
  limpaCuidados();
  caderno.pessoa = null; // o aviso de "saiu" do Supabase chega depois e não repete isto
  soltaTelaAcesa();
  estado.serie = null;
  estado.folha = null;
  troca.para();
  trocaDosCuidados.para();
  if (porVontade) {
    await nuvem.sai();
    limpaOAparelho(pessoa);
  }
  guardaAjustesAteVoltar(pessoa.id, porSubir);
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
  else if (evento === 'SIGNED_OUT') saiDaConta();
  else if (evento === 'SIGNED_IN' && sessao?.user && !caderno.pessoa && !estado.trocandoSenha && !estado.entrada.ocupada) {
    entraNoCaderno(sessao.user);
  }
}

/** Ao esconder o app, sobe o que falta. Ao voltar, começa a buscar o que mudou em outro aparelho e já mostra o que mudou em outra aba. */
export function mudouDeVista() {
  if (!caderno.pessoa) return;
  if (document.visibilityState === 'hidden') {
    troca.sobe(0);
    trocaDosCuidados.sobe(0);
    return;
  }
  trocaDosCuidados.agenda(0);
  if (troca.desdeAUltimaBusca() > UM_MINUTO) buscaDaConta(false);
  if (Date.now() - quandoDesenhou() > UM_MINUTO && naTelaDosCuidados() && !estado.folha) desenhaSemAtropelar(); // o dia pode ter virado
  mostraNovidades();
}
