// A conta deste aparelho: a de verdade ou a da demonstração.
import { nuvemDeMentira, pediuDemonstracao, preparaExemplo, trocaDeMentira } from './demonstracao.js';
import { Nuvem } from './nuvem.js';
import { Troca } from './troca.js';

export let nuvem = null;
export let troca = null;

/** busca é o que vem depois do ? no endereço. */
export function ligaConta(busca) {
  if (pediuDemonstracao(busca)) {
    preparaExemplo(busca);
    nuvem = nuvemDeMentira;
    troca = trocaDeMentira;
    return;
  }
  nuvem = new Nuvem();
  troca = new Troca(nuvem);
}
