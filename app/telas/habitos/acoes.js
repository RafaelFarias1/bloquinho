import { estado } from '../../casca/estado.js';
import { vaiPara } from '../../casca/navegacao.js';
import { desenha } from './tela.js';

/** tela.de é para onde a pessoa volta: a aba Conta ou o "Mais". */
export const habitos = {
  nome: 'habitos',
  desenha,
  aoTocar: {
    'abre-habitos'() { vaiPara({ nome: 'habitos', de: estado.tela }); },
    'sai-dos-habitos'() { vaiPara(estado.tela.de); },
  },
};
