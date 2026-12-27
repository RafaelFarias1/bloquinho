import { jaInstalado } from '../../celular/instalacao.js';
import { confirmaToque } from '../../casca/confirma.js';
import { desenha } from '../../casca/desenho.js';
import { saiPorVontade } from '../../casca/entrada.js';
import { estado } from '../../casca/estado.js';
import { mudaAjustes } from '../../dados/caderno.js';
import { troca } from '../../dados/conta.js';
import { desenha as desenhaConta } from './tela.js';

export const conta = {
  nome: 'conta',
  desenha: (mostrando) => desenhaConta({ ...mostrando, instalado: jaInstalado() }),
  aoTocar: {
    tema({ dataset }) {
      if (estado.caderno.settings.theme === dataset.v) return;
      mudaAjustes({ theme: dataset.v });
      desenha();
    },
    /** Muda só a chave tocada, sem redesenhar a tela: é assim que ela desliza. */
    'liga-aviso'(botao) {
      const { k } = botao.dataset, ligado = !estado.caderno.settings[k];
      mudaAjustes({ [k]: ligado });
      botao.setAttribute('aria-checked', ligado);
    },
    async 'sai-da-conta'(botao) {
      const faltando = troca.faltando();
      if (!confirmaToque(botao, 'sai-da-conta', faltando ? 'Tem coisa sem subir. Sair mesmo?' : 'Toca de novo pra sair')) return;
      await saiPorVontade();
    },
  },
};
