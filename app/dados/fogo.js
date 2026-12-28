// O que a pessoa decide sobre o fogo e o deload, e o que ela já viu. Fica nos ajustes, que sobem para a conta.
import { domingoDe } from '../nucleo/calendario.js';
import { metaEscolhida, metasComNova } from '../nucleo/fogo.js';
import { caderno, mudaAjustes } from './caderno.js';
import { confereBarra } from './meta-com-prazo.js';

/** Um toque no menos (-1) ou no mais (1). Com menos treinos por semana, a última anilha pode entrar na hora. */
export function andaMeta(sentido) {
  const agora = Date.now();
  mudaAjustes({ metas: metasComNova(caderno, metaEscolhida(caderno, agora) + sentido, agora) });
  confereBarra();
}

const decideDeload = (decisao) => mudaAjustes({ deloads: { ...caderno.settings.deloads, [domingoDe(Date.now())]: decisao } });
export const aceitaDeload = () => decideDeload('aceitou');
/** Os treinos leves já feitos continuam leves. */
export const desisteDoDeload = () => decideDeload('desistiu');
export const adiaDeload = () => mudaAjustes({ deloadAdiado: domingoDe(Date.now()) });

/** A festa é uma por semana. */
export const anotaFesta = (semana) => mudaAjustes({ festaDoFogo: semana });

/** apagouEm é a semana que apagou o fogo: a tela só aparece sozinha uma vez para cada uma. */
export function anotaFogoApagado(apagouEm) {
  if (caderno.settings.fogoApagado !== apagouEm) mudaAjustes({ fogoApagado: apagouEm });
}
