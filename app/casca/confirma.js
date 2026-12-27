// Pede um segundo toque antes de apagar ou sair.
import { desenha } from './desenho.js';

const ESPERA = 3500;
let armado = null, desde = 0, relogio = null;

/** No primeiro toque o botão vira a pergunta. Devolve true só no segundo toque, até 3,5 segundos depois. */
export function confirmaToque(botao, oque, pergunta) {
  clearTimeout(relogio);
  if (armado === oque && Date.now() - desde < ESPERA) {
    armado = null;
    return true;
  }
  armado = oque;
  desde = Date.now();
  botao.textContent = pergunta;
  botao.classList.add('armed');
  relogio = setTimeout(() => {
    if (armado !== oque) return;
    armado = null;
    desenha();
  }, ESPERA);
  return false;
}

export const esqueceToque = () => { armado = null; };
