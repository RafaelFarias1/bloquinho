// O Kilo deste momento do dia, o mesmo na tela Hoje e no Calendário. O que ele diz é de cada tela.
import { caraDoDia } from '../nucleo/cara.js';
import { emDeload } from '../nucleo/deload.js';
import { ehPrimeiroDia } from '../nucleo/destaque.js';
import { momentoDoDia } from '../nucleo/dia.js';
import { ACENA } from './kilo/acena.js';
import { BEBE } from './kilo/bebe.js';
import { BOCEJA } from './kilo/boceja.js';
import { CARAS } from './kilo/cara.js';
import { DORME } from './kilo/dorme.js';
import { EXIBE_CAINDO } from './kilo/exibe.js';
import { ORGULHO } from './kilo/orgulho.js';
import { REDE } from './kilo/rede.js';

/** O sono, a manhã e o dia completo não mudam com a cara do dia. */
const DO_MOMENTO = { noite: BOCEJA, manha: BEBE, completo: ORGULHO };

/** O treino por fazer, sem nada faltando. */
function esperandoOTreino(caderno, agora, forte) {
  if (emDeload(caderno, agora)) return REDE;
  return forte ? EXIBE_CAINDO : ACENA;
}

export function kiloDeHoje(caderno, agora) {
  const momento = momentoDoDia(caderno, agora);
  if (DO_MOMENTO[momento]) return DO_MOMENTO[momento];
  if (ehPrimeiroDia(caderno)) return ACENA;
  const { falta, forte } = caraDoDia(caderno, agora);
  if (falta) return CARAS[falta];
  return momento === 'feito' ? DORME : esperandoOTreino(caderno, agora, forte);
}
