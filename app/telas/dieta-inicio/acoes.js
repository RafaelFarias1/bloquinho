import { vaiPara } from '../../casca/navegacao.js';
import { seguraToques } from '../../casca/toque-seguido.js';
import { paraDeSeguir, vaiMontarDieta } from '../../dados/dieta.js';
import { comidaLigada } from '../../nucleo/comida.js';
import { respondeuDaDieta } from '../../nucleo/dieta.js';
import { desenha } from './tela.js';

const responde = (guarda, nome) => () => {
  guarda();
  vaiPara({ nome });
  seguraToques();
};

/** Depois de respondida, a pergunta não volta. A resposta também pode chegar de outro aparelho com ela aberta. */
export const dietaInicio = {
  nome: 'dieta-inicio',
  desenha,
  antes({ caderno }) {
    if (!comidaLigada(caderno)) return { nome: 'hoje' };
    return respondeuDaDieta(caderno) ? { nome: 'comida' } : null;
  },
  aoTocar: { 'tenho-dieta': responde(vaiMontarDieta, 'dieta'), 'nao-tenho-dieta': responde(paraDeSeguir, 'comida') },
};
