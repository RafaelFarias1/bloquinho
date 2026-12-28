// As horas que a pessoa escreve para um sono: "23:10" e o dia viram um momento, ou uma explicação do que não deu certo.
import { chaveDoDia, dataDaChave, hora } from './datas.js';
import { somaDias, ultimosDias } from './sono.js';

const UM_DIA = 24 * 3600e3;
const ERROS = {
  dia: 'Falta escolher o dia em que você acordou.',
  deitou: 'Falta a hora de deitar.',
  acordou: 'Falta a hora de acordar.',
  futuro: 'Essa hora ainda não chegou. Confere o dia e a hora?',
  antes: 'Aí você acordou antes de deitar. Confere o dia e a hora?',
  demais: 'Cada sono vai até 24 horas. Confere o dia e a hora?',
};
const erro = (qual) => ({ erro: ERROS[qual] });

function momento(dia, escrita) {
  const [horas, minutos] = escrita.split(':').map(Number);
  return dataDaChave(dia).setHours(horas, minutos, 0, 0);
}

/** O último momento com esta hora antes de acordar, e o primeiro depois de deitar. */
function antesDe(escrita, acordou) {
  const quando = momento(chaveDoDia(acordou), escrita);
  return quando < acordou ? quando : momento(somaDias(chaveDoDia(acordou), -1), escrita);
}
function depoisDe(escrita, deitou) {
  const quando = momento(chaveDoDia(deitou), escrita);
  return quando > deitou ? quando : momento(somaDias(chaveDoDia(deitou), 1), escrita);
}

/** Um sono de verdade: já acabou, acaba depois de começar e tem até 24 horas. */
function confere(deitou, acordou, agora) {
  if (acordou > agora) return erro('futuro');
  if (acordou <= deitou) return erro('antes');
  return acordou - deitou > UM_DIA ? erro('demais') : { deitou, acordou };
}

/** O que a folha de anotar começa mostrando. Num sono novo, nada vem preenchido. veio é como ela abriu, para saber o que a pessoa mudou. */
export function fichaDoSono(sono = null) {
  const veio = { deitou: sono ? hora(sono.deitou) : '', acordou: sono?.acordou ? hora(sono.acordou) : '', como: sono?.como ?? null };
  return { id: sono?.id ?? null, dia: sono?.acordou ? chaveDoDia(sono.acordou) : null, ...veio, veio, erro: '' };
}

/** Corrigir só a hora não desfaz a resposta que chegou de outro aparelho com a folha aberta. */
export const respostaDaFicha = ({ como, veio }, sono) => (sono && como === veio.como ? sono.como : como);

/** Os dias em que dá para ter acordado. */
export const diasDaFicha = ultimosDias;

/** O sono corrigido: das noites possíveis com estas horas, a mais perto da anotada. Trocar 00:20 por 23:50 vai para a véspera, e não para quase um dia depois. */
function maisPerto(ficha, sono) {
  const distancia = ({ deitou, acordou }) => Math.abs(deitou - sono.deitou) + (sono.acordou ? Math.abs(acordou - sono.acordou) : 0);
  return [-1, 0, 1].map((dias) => {
    const deitou = momento(somaDias(chaveDoDia(sono.deitou), dias), ficha.deitou);
    return ficha.acordou ? { deitou, acordou: depoisDe(ficha.acordou, deitou) } : { deitou };
  }).reduce((perto, outro) => (distancia(outro) < distancia(perto) ? outro : perto));
}

/** As horas da ficha: { deitou, acordou }, ou { erro }. sono é o que a pessoa está corrigindo: o dia sai dele, e as horas em que ela não mexeu não mudam. Sem hora de acordar, ele pode continuar sem ela. */
export function horasDaFicha(ficha, sono, agora) {
  if (sono && ficha.deitou === ficha.veio.deitou && ficha.acordou === ficha.veio.acordou) return { deitou: sono.deitou, acordou: sono.acordou };
  if (!ficha.dia && !sono) return erro('dia');
  if (!ficha.deitou) return erro('deitou');
  if (!ficha.acordou && (!sono || sono.acordou)) return erro('acordou');
  if (!sono) {
    const acordou = momento(ficha.dia, ficha.acordou);
    return confere(antesDe(ficha.deitou, acordou), acordou, agora);
  }
  const { deitou, acordou } = maisPerto(ficha, sono);
  if (acordou) return confere(deitou, acordou, agora);
  return deitou > agora ? erro('futuro') : { deitou };
}

/** Até 24 horas depois de deitar, cada hora do relógio só aparece uma vez, e o dia se sabe sozinho. */
export const precisaDoDia = ({ deitou }, agora) => agora - deitou > UM_DIA;
export const diasDeAcordar = ({ deitou }) => [0, 1].map((depois) => somaDias(chaveDoDia(deitou), depois));

/** A hora em que a pessoa acordou, para o sono que ficou sem o "Acordei!": { acordou } ou { erro }. */
export function horaQueAcordou(sono, { dia, escrita }, agora) {
  if (precisaDoDia(sono, agora) && !dia) return erro('dia');
  if (!escrita) return erro('acordou');
  return confere(sono.deitou, dia ? momento(dia, escrita) : depoisDe(escrita, sono.deitou), agora);
}
