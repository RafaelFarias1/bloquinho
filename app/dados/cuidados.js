// Os cuidados do dia que a pessoa anota. A água mora aqui, o sono em sono.js, as refeições em comida.js e as marcas dos hábitos em habitos.js: quem abre, recebe ou limpa um faz o mesmo com os outros.
// Os copos ficam fora do caderno, num nome só deles, para a conta de cada um.
// Eles se juntam pelo maior de cada parte (veja nucleo/agua.js). Por isso dá para juntar e subir de novo sem contar em dobro.
import { jaTiraramDa, juntaCopos, metaDaAgua, metasComNova, poeCopos, tiraCopo } from '../nucleo/agua.js';
import { chaveDoDia } from '../nucleo/datas.js';
import { ultimosDias } from '../nucleo/sono.js';
import { NOMES, apaga } from './aparelho.js';
import { chegouNovidade, cuidou, mostraNovidade, temNovidade } from './avisos-dos-cuidados.js';
import { caderno, mudaAjustes } from './caderno.js';
import { abreComida, juntaComidaGuardada, limpaComida } from './comida.js';
import { abreMarcas, juntaMarcasGuardadas, limpaMarcas } from './habitos.js';
import { Guardado, soEstes } from './guardado.js';
import { emTexto } from './linhas.js';
import { novoId } from './novo-id.js';
import { Olhada } from './olhada.js';
import { abreSono, juntaSonoGuardado, limpaSono } from './sono.js';

/** parte é onde entram os copos desta abertura do app. Troca de nome quando alguém tira dela. naConta tem os dias como a conta confirmou, no mesmo formato de caderno.cuidados. */
let parte = null, naConta = {};

const nomeDaVez = () => NOMES.cuidados(caderno.pessoa.id), guardado = new Guardado(nomeDaVez);
/** As telas mudam hoje e ontem, e outro aparelho pode subir atrasado o que anotou nestes dias. */
const olhada = new Olhada((agora) => ultimosDias(agora).at(-1));
const aguaDe = (dias, dia) => dias[dia]?.agua || {};
const iguais = (um, outro) => emTexto(um) === emTexto(outro);

function juntaDias(uns, outros) {
  const juntos = { ...uns };
  for (const dia of Object.keys(outros)) juntos[dia] = { ...outros[dia], ...uns[dia], agua: juntaCopos(aguaDe(uns, dia), aguaDe(outros, dia)) };
  return juntos;
}

/** Os dias com copos que a conta ainda não tem: ['2026-10-24']. */
const diasPorSubir = () => Object.keys(caderno.cuidados).filter((dia) => !iguais(aguaDe(naConta, dia), juntaCopos(aguaDe(naConta, dia), aguaDe(caderno.cuidados, dia))));

const guardaTudo = () => guardado.guarda({ dias: caderno.cuidados, naConta, veioTudo: caderno.veioTudo });

/** Traz para a memória os copos que outra aba guardou. */
function juntaGuardados() {
  const novo = guardado.novidade(), antes = caderno.cuidados, jaTinhaTudo = caderno.veioTudo;
  if (!novo) return;
  naConta = juntaDias(naConta, novo.naConta || {});
  caderno.cuidados = juntaDias(antes, novo.dias || {});
  caderno.veioTudo = jaTinhaTudo || novo.veioTudo === true;
  chegouNovidade(caderno.veioTudo !== jaTinhaTudo || !iguais(antes, caderno.cuidados));
}

/** Traz o que outra aba guardou, porque a tela vai se desenhar. Diz se tinha algo que ela ainda não mostrava. */
export function recebeCuidados() {
  if (!caderno.pessoa) return false;
  juntaGuardados();
  juntaSonoGuardado();
  juntaComidaGuardada();
  juntaMarcasGuardadas();
  return mostraNovidade();
}

/** De qual dia em diante buscar os copos na conta. */
export const aguaDesde = () => olhada.desde();

/** Roda logo depois de abrir o caderno da pessoa. */
export function abreCuidados() {
  parte = novoId();
  naConta = {};
  guardado.esquece();
  olhada.recomeca();
  abreSono();
  abreComida();
  abreMarcas();
  juntaGuardados();
}

function mudaAgua(dia, muda) {
  juntaGuardados();
  const antes = aguaDe(caderno.cuidados, dia);
  const agua = muda(antes);
  if (agua === antes) return;
  caderno.cuidados = { ...caderno.cuidados, [dia]: { ...caderno.cuidados[dia], agua } };
  guardaTudo();
  cuidou();
}

export const bebeCopos = (dia, quantos) => mudaAgua(dia, (agua) => {
  if (jaTiraramDa(agua, parte)) parte = novoId();
  return poeCopos(agua, parte, quantos);
});
export const devolveCopo = (dia) => mudaAgua(dia, (agua) => tiraCopo(agua, parte));

/** Um toque no menos (-1) ou no mais (1). Vale de hoje em diante. */
export function andaMetaDaAgua(sentido) {
  const agora = Date.now(), hoje = chaveDoDia(agora);
  mudaAjustes({ metasDaAgua: metasComNova(caderno, hoje, metaDaAgua(caderno, hoje) + sentido, agora) });
}

/** Desligar só tira a água das telas: os copos e a meta continuam guardados. */
export const ligaAgua = (valor) => mudaAjustes({ aguaLigada: { valor, quando: Date.now() } });

/** O que falta subir, em linhas: [{ dia, agua }]. */
export const cuidadosPorSubir = () => diasPorSubir().map((dia) => ({ dia, agua: aguaDe(caderno.cuidados, dia) }));

const emDias = (linhas) => Object.fromEntries(linhas.map(({ dia, agua }) => [dia, { agua: agua || {} }]));

/** A conta tem estas linhas, porque vieram dela, desde o dia inicio, ou porque acabaram de subir. Diz se falta mostrar algo nesta aba, também o que outra aba guardou antes. */
export function confirmaCuidados(linhas, inicio = null) {
  juntaGuardados();
  if (inicio) olhada.olhou();
  const antes = caderno.cuidados, dias = emDias(linhas), jaNaConta = naConta;
  naConta = juntaDias(naConta, dias);
  caderno.cuidados = juntaDias(antes, dias);
  const mudou = !iguais(antes, caderno.cuidados);
  chegouNovidade(mudou);
  if (mudou || !iguais(jaNaConta, naConta)) guardaTudo();
  return temNovidade();
}

/** A água, o sono, a comida e as marcas chegaram inteiros da conta, desde o primeiro dia. Só então o Calendário sabe o que é recorde. Diz se isso é novo. */
export function chegouTudo() {
  if (caderno.veioTudo) return false;
  caderno.veioTudo = true;
  guardaTudo();
  return true;
}

/** A pessoa está saindo da conta. Só o que não subiu espera no aparelho, no nome desta conta, até ela voltar. */
export function limpaCuidados() {
  limpaSono();
  limpaComida();
  limpaMarcas();
  juntaGuardados();
  const ficam = diasPorSubir();
  if (ficam.length) guardado.guarda({ dias: soEstes(caderno.cuidados, ficam), naConta: soEstes(naConta, ficam) });
  else apaga(nomeDaVez());
}
