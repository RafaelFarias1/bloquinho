// Pede um segundo toque antes de apagar ou sair.
import { desenha, desenhaFolha } from './desenho.js';

const ESPERA = 3500;
let perguntando = null, desde = 0, relogio = null;

/**
 * No primeiro toque o botão vira a pergunta. Devolve true só no segundo toque, até 3,5 segundos depois.
 * O segundo toque vale só no botão que mostra a pergunta: desenhado de novo, ele é outro e pergunta outra vez.
 */
export function confirmaToque(botao, pergunta) {
  clearTimeout(relogio);
  if (perguntando === botao && Date.now() - desde < ESPERA) {
    perguntando = null;
    return true;
  }
  perguntando = botao;
  desde = Date.now();
  botao.textContent = pergunta;
  botao.classList.add('armed');
  relogio = setTimeout(() => {
    if (!botao.isConnected) return; // a tela já foi desenhada de novo, sem a pergunta
    perguntando = null;
    desenha();
    desenhaFolha(true); // o botão pode estar numa folha de baixo
  }, ESPERA);
  return false;
}
