import { abreFolha } from '../../casca/desenho.js';
import { desenha } from './tela.js';

export const tecnicas = {
  nome: 'tecnicas',
  desenha,
  abre: () => ({}),
  aoTocar: { 'abre-tecnicas'() { abreFolha('tecnicas'); } },
};
