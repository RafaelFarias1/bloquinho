import { desenha } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { vaiPara } from '../../casca/navegacao.js';
import { desenha as desenhaTecnicas } from './tela.js';

export const tecnicas = {
  nome: 'tecnicas',
  desenha: desenhaTecnicas,
  aoTocar: {
    'abre-tecnicas'() { vaiPara({ nome: 'tecnicas', de: estado.tela.nome }); },
    'ver-todas-as-tecnicas'() {
      estado.tela = { ...estado.tela, todas: true };
      desenha();
    },
  },
};
