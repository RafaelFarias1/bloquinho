import { jaInstalado } from '../../celular/instalacao.js';
import { confirmaToque } from '../../casca/confirma.js';
import { desenha } from '../../casca/desenho.js';
import { saiDaConta } from '../../casca/entrada.js';
import { estado } from '../../casca/estado.js';
import { mudaAjustes } from '../../dados/caderno.js';
import { troca } from '../../dados/conta.js';
import { desenha as desenhaConta } from './tela.js';

const ESPERA_SUBIR = 4000;

export const conta = {
  nome: 'conta',
  desenha: (mostrando) => desenhaConta({ ...mostrando, instalado: jaInstalado() }),
  aoTocar: {
    tema({ dataset }) {
      if (estado.caderno.settings.theme === dataset.v) return;
      mudaAjustes({ theme: dataset.v });
      desenha();
    },
    'liga-aviso'({ dataset }) {
      mudaAjustes({ [dataset.k]: !estado.caderno.settings[dataset.k] });
      desenha();
    },
    async 'sai-da-conta'(botao) {
      const faltando = troca.faltando();
      if (!confirmaToque(botao, 'sai-da-conta', faltando ? 'tem coisa sem subir. sair mesmo?' : 'toca de novo pra sair')) return;
      if (faltando) await troca.sobe(ESPERA_SUBIR);
      await saiDaConta(true);
    },
  },
};
