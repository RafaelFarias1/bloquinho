// O Kilo de cada hábito: no lugar, para os botões, e caindo, para a tela dele.
import { ALONGA, ALONGA_NO_LUGAR } from './kilo/alonga.js';
import { DANCA, DANCA_NO_LUGAR } from './kilo/danca.js';
import { LENDO, LENDO_NO_LUGAR } from './kilo/lendo.js';
import { MEDITA, MEDITA_NO_LUGAR } from './kilo/medita.js';

const NO_LUGAR = { ler: LENDO_NO_LUGAR, calma: MEDITA_NO_LUGAR, corpo: ALONGA_NO_LUGAR, lazer: DANCA_NO_LUGAR };
const CAINDO = { ler: LENDO, calma: MEDITA, corpo: ALONGA, lazer: DANCA };

export const caraNoLugar = (cara) => NO_LUGAR[cara];
export const caraCaindo = (cara) => CAINDO[cara];
