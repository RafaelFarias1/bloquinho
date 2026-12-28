// Os cuidados do dia que a pessoa anota: por enquanto, a água. Ficam fora do caderno, num nome só deles, para a conta de cada um.
// Tudo aqui se junta pelo maior de cada parte (veja nucleo/agua.js). Por isso dá para juntar e subir de novo sem contar em dobro.
import { jaTiraramDa, juntaCopos, metaDaAgua, metasComNova, ontemDe, poeCopos, tiraCopo } from '../nucleo/agua.js';
import { chaveDoDia } from '../nucleo/datas.js';
import { NOMES, apaga, guarda, leObjeto, pedeParaNaoLimpar } from './aparelho.js';
import { caderno, mudaAjustes } from './caderno.js';
import { emTexto } from './linhas.js';
import { novoId } from './novo-id.js';

/** parte é onde entram os copos desta abertura do app. Troca de nome quando alguém tira dela. naConta tem os dias como a conta confirmou, no mesmo formato de caderno.cuidados. */
let parte = null, naConta = {};
let aoAnotar = () => {}, aoFalhar = () => {};

/** anotou roda depois de cada copo, para subir à conta. falhou roda se o aparelho não deixou guardar. */
export function quandoCuidar(anotou, falhou) {
  aoAnotar = anotou;
  aoFalhar = falhou;
}

const nomeDaVez = () => NOMES.cuidados(caderno.pessoa.id);
const aguaDe = (dias, dia) => dias[dia]?.agua || {};
const iguais = (um, outro) => emTexto(um) === emTexto(outro);

function juntaDias(uns, outros) {
  const juntos = { ...uns };
  for (const dia of Object.keys(outros)) juntos[dia] = { ...outros[dia], ...uns[dia], agua: juntaCopos(aguaDe(uns, dia), aguaDe(outros, dia)) };
  return juntos;
}

/** Os dias com copos que a conta ainda não tem: ['2026-10-24']. */
const diasPorSubir = () => Object.keys(caderno.cuidados).filter((dia) => !iguais(aguaDe(naConta, dia), juntaCopos(aguaDe(naConta, dia), aguaDe(caderno.cuidados, dia))));

function guardaTudo() {
  if (!guarda(nomeDaVez(), { dias: caderno.cuidados, naConta })) aoFalhar();
}

/** Traz o que outra aba guardou. Diz se mudou algo nesta. */
export function recebeCuidados() {
  if (!caderno.pessoa) return false;
  const guardado = leObjeto(nomeDaVez()), antes = caderno.cuidados;
  if (!guardado) return false;
  naConta = juntaDias(naConta, guardado.naConta || {});
  caderno.cuidados = juntaDias(antes, guardado.dias || {});
  return !iguais(antes, caderno.cuidados);
}

/** Roda logo depois de abrir o caderno da pessoa. Dos dias que não aparecem mais, só ficam os que ainda não subiram. */
export function abreCuidados() {
  parte = novoId();
  naConta = {};
  recebeCuidados();
  const ontem = ontemDe(Date.now()), ficam = new Set(diasPorSubir());
  const velhos = Object.keys(caderno.cuidados).filter((dia) => dia < ontem && !ficam.has(dia));
  if (!velhos.length) return;
  for (const dia of velhos) {
    delete caderno.cuidados[dia];
    delete naConta[dia];
  }
  guardaTudo();
}

function mudaAgua(dia, muda) {
  recebeCuidados();
  const antes = aguaDe(caderno.cuidados, dia);
  const agua = muda(antes);
  if (agua === antes) return;
  caderno.cuidados = { ...caderno.cuidados, [dia]: { ...caderno.cuidados[dia], agua } };
  guardaTudo();
  pedeParaNaoLimpar();
  aoAnotar();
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

/** A conta tem estas linhas, porque vieram dela ou porque acabaram de subir. Diz se mudou algo nesta aba. */
export function confirmaCuidados(linhas) {
  recebeCuidados();
  const antes = caderno.cuidados, dias = emDias(linhas), jaNaConta = naConta;
  naConta = juntaDias(naConta, dias);
  caderno.cuidados = juntaDias(antes, dias);
  const mudou = !iguais(antes, caderno.cuidados);
  if (mudou || !iguais(jaNaConta, naConta)) guardaTudo();
  return mudou;
}

/** A pessoa está saindo da conta. O que não subiu espera no aparelho, no nome desta conta, até ela voltar. */
export function limpaCuidados() {
  recebeCuidados();
  if (diasPorSubir().length) guardaTudo();
  else apaga(nomeDaVez());
}
