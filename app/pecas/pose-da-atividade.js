// O Kilo de cada atividade: no lugar, para os botões, e caindo, para a tela dela.
import { ALONGA, ALONGA_NO_LUGAR } from './kilo/alonga.js';
import { CHUTA, CHUTA_NO_LUGAR } from './kilo/chuta.js';
import { DANCA, DANCA_NO_LUGAR } from './kilo/danca.js';
import { GINGA_NO_LUGAR } from './kilo/ginga.js';
import { JOIA } from './kilo/joia.js';
import { LENDO, LENDO_NO_LUGAR } from './kilo/lendo.js';
import { MEDITA } from './kilo/medita.js';
import { NADA, NADA_NO_LUGAR } from './kilo/nada.js';
import { PEDALA, PEDALA_NO_LUGAR } from './kilo/pedala.js';
import { PULA_CORDA, PULA_CORDA_NO_LUGAR } from './kilo/pula-corda.js';
import { TROTA, TROTA_CAINDO } from './kilo/trota.js';

/** Pelo nome que fica anotado. O jiu-jitsu tem ficha própria, com o Kilo dela. */
const NO_LUGAR = {
  Corrida: TROTA, Bike: PEDALA_NO_LUGAR, Natação: NADA_NO_LUGAR, 'Jiu-jitsu': GINGA_NO_LUGAR, Futebol: CHUTA_NO_LUGAR, Corda: PULA_CORDA_NO_LUGAR,
  Alongamento: ALONGA_NO_LUGAR, Dança: DANCA_NO_LUGAR, Leitura: LENDO_NO_LUGAR,
};
const CAINDO = {
  Corrida: TROTA_CAINDO, Caminhada: TROTA_CAINDO, Bike: PEDALA, Natação: NADA, Futebol: CHUTA, Corda: PULA_CORDA, Alongamento: ALONGA, Dança: DANCA, Leitura: LENDO, Yoga: MEDITA,
};

export const kiloDoBotao = (atividade) => NO_LUGAR[atividade];
/** A que a pessoa escreveu com outro nome ganha o Kilo de polegar para cima. */
export const kiloDaTela = (atividade) => (Object.hasOwn(CAINDO, atividade) ? CAINDO[atividade] : JOIA);
