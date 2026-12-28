import { estado } from '../../casca/estado.js';
import { ligaComida } from '../../dados/comida.js';
import { ligaAgua } from '../../dados/cuidados.js';
import { ligaHabitos } from '../../dados/habitos.js';
import { ligaSono } from '../../dados/sono.js';
import { aguaLigada } from '../../nucleo/agua.js';
import { comidaLigada } from '../../nucleo/comida.js';
import { habitosLigados } from '../../nucleo/habitos.js';
import { sonoLigado } from '../../nucleo/hora-de-dormir.js';
import { desenha } from './tela.js';

/** Muda só a chave, sem redesenhar a tela: é assim que ela desliza. */
const liga = (ligado, muda) => (botao) => {
  const agora = !ligado(estado.caderno);
  muda(agora);
  botao.setAttribute('aria-checked', agora);
};

/** É a aba Conta. */
export const cuidados = {
  nome: 'cuidados',
  desenha,
  aoTocar: {
    'liga-agua': liga(aguaLigada, ligaAgua),
    'liga-comida': liga(comidaLigada, ligaComida),
    'liga-sono': liga(sonoLigado, ligaSono),
    'liga-habitos': liga(habitosLigados, ligaHabitos),
  },
};
