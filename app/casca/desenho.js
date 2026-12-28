// Desenha a tela aberta na página.
import { outraAbaGuardou, recebeDaOutraAba } from '../dados/caderno.js';
import { recebeCuidados } from '../dados/cuidados.js';
import { treinoDe } from '../nucleo/treinos.js';
import { ABAS, abas } from '../pecas/abas.js';
import { tiraAvisoDaTela } from '../pecas/aviso.js';
import { emCompasso } from '../pecas/movimento.js';
import { estado } from './estado.js';
import { folhaDe, telaDe } from './registro.js';
import { aplicaTema } from './tema.js';

let focoDepois = null, depois = [], faltaDesenhar = false, folhaNaPagina = '', folhaDaVez = null, momentoDaVez = null, desenhouEm = 0;

/** Roda uma vez só, no próximo desenho, com a tela já na página. */
export const depoisDeDesenhar = (funcao) => depois.push(funcao);
/** O campo em que a pessoa começa a escrever depois do próximo desenho. */
export const focaDepois = (id) => { focoDepois = id; };

/** Arruma a tela aberta ou troca por outra, se ela não tem mais o que mostrar. */
function escolheTela() {
  if (!estado.caderno.pessoa) estado.tela = { nome: 'entrar' };
  for (;;) {
    const tela = telaDe(estado.tela.nome), outra = tela.antes?.(estado);
    if (!outra) return tela;
    estado.tela = outra;
  }
}

const agora = () => ({ ...estado, agora: Date.now() });

function desenhaAbas() {
  const naAba = Boolean(estado.caderno.pessoa) && ABAS.some(({ nome }) => nome === estado.tela.nome);
  document.body.toggleAttribute('data-tabs', naAba);
  document.getElementById('tabLayer').innerHTML = naAba ? abas(estado.tela.nome) : '';
}

/** Sem mudar de assunto, a tela e a folha se redesenham paradas: os movimentos de entrada não rodam de novo. */
function ficaParada(elemento, parada) {
  elemento.toggleAttribute('data-parada', parada);
  emCompasso();
}

/** deNovo desenha mesmo que nada tenha mudado, para desfazer o que um toque escreveu direto na página. */
export function desenhaFolha(deNovo = false) {
  const folha = folhaDe(estado.folha?.nome);
  if (folha?.vale && !folha.vale(estado)) estado.folha = null;
  const daTela = telaDe(estado.tela.nome)?.folha?.(estado);
  const pagina = String(daTela || (estado.folha && folha.desenha(agora())) || '');
  if (pagina === folhaNaPagina && !deNovo) return;
  const nome = daTela ? estado.serie?.ask?.nome : estado.folha?.nome, camada = document.getElementById('sheetLayer'), campo = document.activeElement?.id;
  if (pagina && nome !== folhaDaVez) tiraAvisoDaTela();
  const mesma = Boolean(pagina) && nome === folhaDaVez, rolou = mesma && camada.querySelector('.folha')?.scrollTop;
  camada.innerHTML = pagina;
  ficaParada(camada, mesma);
  if (rolou) camada.querySelector('.folha').scrollTop = rolou; // marcar uma opção não volta para o começo da folha
  if (campo) document.getElementById(campo)?.focus();
  folhaNaPagina = pagina;
  folhaDaVez = pagina ? nome : null;
}

/** dados é o que a folha precisa para abrir, como a rodada ou o dia. */
export function abreFolha(nome, dados) {
  const folha = folhaDe(nome).abre(dados);
  if (!folha) return;
  estado.folha = { ...folha, nome };
  desenhaFolha();
}

export function fechaFolha() {
  estado.folha = null;
  desenhaFolha();
}

function foca() {
  const campo = focoDepois && document.getElementById(focoDepois);
  focoDepois = null;
  campo?.focus();
  campo?.select?.();
}

const momentoDe = (tela) => JSON.stringify([estado.tela.nome, estado.tela.wid, estado.tela.sid, tela.momento?.(estado)]);
export const quandoDesenhou = () => desenhouEm;

export function desenha() {
  recebeDaOutraAba(esperaParaReceber);
  recebeCuidados();
  const tela = escolheTela(), pagina = document.getElementById('app'), momento = momentoDe(tela);
  aplicaTema();
  if (momento !== momentoDaVez) tiraAvisoDaTela();
  pagina.innerHTML = tela.desenha(agora());
  ficaParada(pagina, momento === momentoDaVez);
  momentoDaVez = momento;
  desenhouEm = Date.now();
  desenhaAbas();
  desenhaFolha();
  tela.depois?.();
  foca();
  const funcoes = depois;
  depois = [];
  for (const funcao of funcoes) funcao();
}

/** O treino aberto na tela foi apagado em outro lugar. Ele fica até a pessoa sair da tela: se ela mudar algo nele, ele volta. */
const tiraOTreinoAberto = (novo) => Boolean(treinoDe(estado.caderno, estado.tela.wid) && !treinoDe(novo, estado.tela.wid));

/** Quem está escrevendo ou no meio de uma série não vê o caderno mudar: o novo já está guardado e aparece depois. */
export const esperaParaReceber = (novo) => Boolean(estado.serie || escrevendo() || tiraOTreinoAberto(novo));

/** Mostra o que outra aba guardou. O que precisa esperar aparece no próximo desenho em que já der. */
export function mostraNovidades() {
  if (recebeCuidados()) mostraCuidados();
  if (recebeDaOutraAba(esperaParaReceber)) desenha();
  else if (escrevendo() && outraAbaGuardou()) faltaDesenhar = true;
}

export const escrevendo = () => Boolean(document.activeElement?.matches?.('input, textarea, select'));

/** O que chega da conta não atropela quem está escrevendo: espera a pessoa sair do campo. */
export function desenhaSemAtropelar() {
  faltaDesenhar = escrevendo();
  if (!faltaDesenhar) desenha();
}

/** Onde os copos, o sono, as refeições ou as marcas dos hábitos aparecem, e onde o dia pode ter virado. */
export const naTelaDosCuidados = () => ['hoje', 'calendario', 'agua', 'comida', 'sono', 'dormindo', 'que-horas-acordou', 'acordei', 'habito', 'meta'].includes(estado.tela.nome);

/** Chegaram copos, um sono, uma refeição ou uma marca de outra aba ou de outro aparelho. Nas outras telas eles não aparecem, e nada precisa mudar. */
export function mostraCuidados() {
  if (naTelaDosCuidados()) desenhaSemAtropelar();
}

export const desenhaSeFaltou = () => { if (faltaDesenhar) desenhaSemAtropelar(); };
