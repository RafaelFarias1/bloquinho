// A conta deste aparelho: a de verdade ou a da demonstração.
import { cuidadosDeMentira, nuvemDeMentira, pediuDemonstracao, preparaExemplo, trocaDeMentira } from './demonstracao.js';
import { Nuvem } from './nuvem.js';
import { TrocaDosCuidados } from './troca-dos-cuidados.js';
import { Troca } from './troca.js';

export let nuvem = null;
export let troca = null;
export let trocaDosCuidados = null;

/** busca é o que vem depois do ? no endereço. */
export function ligaConta(busca) {
  if (pediuDemonstracao(busca)) {
    preparaExemplo(busca);
    nuvem = nuvemDeMentira;
    troca = trocaDeMentira;
    trocaDosCuidados = cuidadosDeMentira;
    return;
  }
  nuvem = new Nuvem();
  troca = new Troca(nuvem);
  trocaDosCuidados = new TrocaDosCuidados(nuvem);
}
