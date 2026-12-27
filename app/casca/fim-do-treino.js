// O que acontece na tela do treino quando a rodada fecha.
import { desenhaQuadro } from '../pecas/lapis.js';
import { abreFolha, depoisDeDesenhar } from './desenho.js';
import { estado } from './estado.js';

const NO_TREINO = ['treino', 'editar'];

/** Desenha o quadro do resultado e, se o treino ficou abaixo do normal, pergunta o motivo. Os números são a espera de cada um. */
export function comemoraFim(rodada, { quadro, motivo }) {
  estado.recente.fechou = true;
  depoisDeDesenhar(() => {
    desenhaQuadro(document.querySelector('.compare--final'), { espera: quadro });
    estado.recente.fechou = false;
  });
  if (!rodada.below) return;
  depoisDeDesenhar(() => setTimeout(() => {
    if (NO_TREINO.includes(estado.tela.nome) && !estado.folha) abreFolha('motivo', { sid: rodada.id });
  }, motivo));
}
