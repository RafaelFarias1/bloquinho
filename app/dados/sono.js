// Os sonos que a pessoa anota. Ficam fora do caderno, num nome só deles, para a conta de cada um.
// Cada sono tem um id, e o mesmo sono mudado em dois lugares se junta: veja juntaSono, em nucleo/sono.js. Por isso dá para juntar e subir de novo sem repetir.
import { andaHora, horaDeAcordar, metasDoSonoAndando, noMinuto } from '../nucleo/hora-de-dormir.js';
import { chaveDoDia } from '../nucleo/datas.js';
import { juntaSonos, montaSono, responde, semNada, somaDias, sonosAbertos, trocaHoras, ultimosDias } from '../nucleo/sono.js';
import { NOMES, apaga, guarda, leObjeto } from './aparelho.js';
import { chegouNovidade, cuidou, naoGuardou, temNovidade } from './avisos-dos-cuidados.js';
import { caderno, mudaAjustes } from './caderno.js';
import { emTexto } from './linhas.js';
import { novoId } from './novo-id.js';

/** Os sonos como a conta confirmou, no mesmo formato de caderno.sonos. */
let naConta = {};

const nomeDaVez = () => NOMES.sono(caderno.pessoa.id);
const iguais = (um, outro) => emTexto(um) === emTexto(outro);

/** Os ids do que a conta ainda não tem. */
const porSubir = () => Object.keys(caderno.sonos).filter((id) => !iguais(naConta[id], caderno.sonos[id]));

function guardaTudo() {
  if (!guarda(nomeDaVez(), { sonos: caderno.sonos, naConta })) naoGuardou();
}

/** Traz para a memória o que outra aba guardou. */
export function juntaSonoGuardado() {
  const guardado = leObjeto(nomeDaVez()), antes = caderno.sonos;
  if (!guardado) return;
  naConta = juntaSonos(naConta, guardado.naConta);
  caderno.sonos = juntaSonos(antes, guardado.sonos);
  chegouNovidade(!iguais(antes, caderno.sonos));
}

/** O sono do primeiro dia da lista pode ter começado, e morar, no dia antes dele. */
const primeiraLinha = () => somaDias(ultimosDias(Date.now()).at(-1), -1);

/** Roda logo depois de abrir o caderno da pessoa. O que é mais velho que a lista só fica no aparelho se ainda não subiu. */
export function abreSono() {
  naConta = {};
  juntaSonoGuardado();
  const desde = primeiraLinha(), ficam = new Set(porSubir()), velhos = Object.keys(caderno.sonos).filter((id) => caderno.sonos[id].dia < desde && !ficam.has(id));
  if (!velhos.length) return;
  for (const id of velhos) {
    delete caderno.sonos[id];
    delete naConta[id];
  }
  guardaTudo();
}

function poe(sonos) {
  caderno.sonos = { ...caderno.sonos, ...sonos };
  guardaTudo();
  cuidou();
}

/** muda(sono) devolve o sono novo. O que outra aba ou outro aparelho apagou não volta. */
function mudaSonos(ids, muda) {
  juntaSonoGuardado();
  const vivos = ids.filter((id) => caderno.sonos[id] && !caderno.sonos[id].apagado);
  if (vivos.length) poe(Object.fromEntries(vivos.map((id) => [id, muda(caderno.sonos[id])])));
}

/** Marca a hora de deitar. Se outra aba já marcou, continua sendo a mesma noite. */
export function vaiDormir(ate) {
  juntaSonoGuardado();
  const agora = Date.now();
  if (!sonosAbertos(caderno, agora).length) poe({ [novoId()]: montaSono(caderno, { deitou: noMinuto(agora), ate }, agora) });
}

/** Os que a pessoa acabou de dormir. Tocar em outro lugar, no mesmo sono, muda a hora em vez de anotar outro. */
export const acorda = (ids, quando) => mudaSonos(ids, (sono) => trocaHoras(sono, { deitou: sono.deitou, acordou: noMinuto(quando) }, Date.now()));
export const naoLembra = (ids) => mudaSonos(ids, (sono) => trocaHoras(sono, { deitou: sono.deitou, semHora: true }, Date.now()));
export const respondeComoAcordou = (ids, como) => mudaSonos(ids, (sono) => responde(sono, como, Date.now()));
export const apagaSonos = (ids) => mudaSonos(ids, semNada);

export function anotaSono({ deitou, acordou }, como) {
  juntaSonoGuardado();
  const agora = Date.now(), sono = montaSono(caderno, { deitou, acordou }, agora);
  poe({ [novoId()]: como ? responde(sono, como, agora) : sono });
}

/** Só o que mudou leva a hora de agora: assim, corrigir a resposta aqui não desfaz a hora corrigida em outro aparelho. */
export const corrigeSono = (id, { deitou, acordou }, como) => mudaSonos([id], (sono) => {
  const horas = acordou ? { deitou, acordou } : { deitou, semHora: true }, mudou = deitou !== sono.deitou || acordou !== sono.acordou;
  const novo = mudou ? trocaHoras(sono, horas, Date.now()) : sono;
  return como === sono.como ? novo : responde(novo, como, Date.now());
});

/** Desligar só tira o sono das telas: o que foi anotado continua guardado. */
export const ligaSono = (valor) => mudaAjustes({ sonoLigado: { valor, quando: Date.now() } });
export const andaHoraDeAcordar = (sentido) => mudaAjustes({ horaDeAcordar: { valor: andaHora(horaDeAcordar(caderno), sentido), quando: Date.now() } });
export function andaMetaDoSono(sentido) {
  const agora = Date.now();
  mudaAjustes({ metasDoSono: metasDoSonoAndando(caderno, chaveDoDia(agora), sentido, agora) });
}

/** O que falta subir, em linhas inteiras: [{ dia, sono }]. */
export function sonoPorSubir() {
  const dias = new Set(porSubir().map((id) => caderno.sonos[id].dia));
  return [...dias].sort().map((dia) => ({ dia, sono: Object.fromEntries(Object.entries(caderno.sonos).filter(([, sono]) => sono.dia === dia).map(([id, { dia: _, ...resto }]) => [id, resto])) }));
}

/** Desde qual linha da conta o app precisa olhar. */
export const sonoDesde = () => [primeiraLinha(), ...sonoPorSubir().map(({ dia }) => dia)].sort()[0];

/** A conta tem estas linhas, porque vieram dela ou porque acabaram de subir. Diz se falta mostrar algo nesta aba. */
export function confirmaSono(linhas) {
  juntaSonoGuardado();
  const daConta = Object.fromEntries(linhas.flatMap(({ dia, sono }) => Object.entries(sono || {}).map(([id, um]) => [id, { dia, ...um }])));
  const antes = [caderno.sonos, naConta];
  naConta = juntaSonos(naConta, daConta);
  caderno.sonos = juntaSonos(caderno.sonos, daConta);
  chegouNovidade(!iguais(antes[0], caderno.sonos));
  if (!iguais(antes, [caderno.sonos, naConta])) guardaTudo();
  return temNovidade();
}

/** A pessoa está saindo da conta. O que não subiu espera no aparelho, no nome desta conta, até ela voltar. */
export function limpaSono() {
  juntaSonoGuardado();
  if (porSubir().length) guardaTudo();
  else apaga(nomeDaVez());
}
