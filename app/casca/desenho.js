// Desenha a tela aberta na página.
import { outraAbaGuardou, recebeDaOutraAba } from '../dados/caderno.js';
import { treinoDe } from '../nucleo/treinos.js';
import { ABAS, abas } from '../pecas/abas.js';
import { estado } from './estado.js';
import { folhaDe, telaDe } from './registro.js';
import { aplicaTema } from './tema.js';

let focoDepois = null, depois = [], faltaDesenhar = false, folhaNaPagina = '';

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

export function desenhaFolha() {
  const folha = folhaDe(estado.folha?.nome);
  if (folha?.vale && !folha.vale(estado)) estado.folha = null;
  const daTela = telaDe(estado.tela.nome)?.folha?.(estado);
  const pagina = String(daTela || (estado.folha && folha.desenha(agora())) || '');
  if (pagina === folhaNaPagina) return;
  document.getElementById('sheetLayer').innerHTML = pagina;
  folhaNaPagina = pagina;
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

export function desenha() {
  recebeDaOutraAba(esperaParaReceber);
  aplicaTema();
  const tela = escolheTela();
  document.getElementById('app').innerHTML = tela.desenha(agora());
  document.body.dataset.view = estado.tela.nome;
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
export const esperaParaReceber = (novo) => Boolean(estado.serie || estado.ocupado || escrevendo() || tiraOTreinoAberto(novo));

/** Mostra o que outra aba guardou. O que precisa esperar aparece no próximo desenho em que já der. */
export function mostraNovidades() {
  if (recebeDaOutraAba(esperaParaReceber)) desenha();
  else if (escrevendo() && outraAbaGuardou()) faltaDesenhar = true;
}

export const escrevendo = () => Boolean(document.activeElement?.matches?.('input, textarea, select'));

/** O que chega da conta não atropela quem está escrevendo: espera a pessoa sair do campo. */
export function desenhaSemAtropelar() {
  faltaDesenhar = estado.ocupado || escrevendo();
  if (!faltaDesenhar) desenha();
}

export const desenhaSeFaltou = () => { if (faltaDesenhar) desenhaSemAtropelar(); };

/** Desenha de novo sem tirar a pessoa do campo em que ela está. */
export function desenhaNoMesmoCampo() {
  setTimeout(() => {
    const id = document.activeElement?.id;
    desenha();
    if (id) document.getElementById(id)?.focus();
  }, 0);
}
