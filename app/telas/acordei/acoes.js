import { desenha as desenhaTela } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { respondeComoAcordou } from '../../dados/sono.js';
import { sonoLigado } from '../../nucleo/hora-de-dormir.js';
import { desenha } from './tela.js';

/** tela.ids são os sonos que acabaram agora. Um deles pode ter sido apagado em outro aparelho. */
const sonosDaTela = ({ caderno, tela }) => tela.ids.map((id) => caderno.sonos[id]).filter((sono) => sono?.acordou);

export const acordei = {
  nome: 'acordei',
  desenha: (mostrando) => desenha({ sonos: sonosDaTela(mostrando) }),
  antes: (mostrando) => (sonoLigado(mostrando.caderno) && sonosDaTela(mostrando).length ? null : { nome: 'hoje' }),
  aoTocar: {
    /** A resposta fica guardada na hora: fechar o app sem o "Bom dia!" não a perde. */
    'como-acordei'({ dataset }) {
      const [{ como }] = sonosDaTela(estado);
      respondeComoAcordou(estado.tela.ids, como === dataset.v ? null : dataset.v);
      desenhaTela();
    },
  },
};
