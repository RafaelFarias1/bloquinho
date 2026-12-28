import { estado } from '../../casca/estado.js';
import { vaiPara } from '../../casca/navegacao.js';
import { aplicaTema, temaNaTela } from '../../casca/tema.js';
import { mudaAjustes } from '../../dados/caderno.js';
import { TEMAS } from '../../pecas/temas.js';
import { desenha } from './tela.js';

const marca = (id, sim) => document.getElementById(id).setAttribute('aria-checked', sim);

/** Pinta a página e muda só as marcas, sem redesenhar a tela: é assim que a chave desliza. */
function prova(tema) {
  estado.tela = { ...estado.tela, provando: tema };
  aplicaTema();
  for (const [valor] of TEMAS) marca(`tema-${valor}`, valor === temaNaTela(tema));
  marca('junto', tema === 'auto');
}

/** Com a chave ligada, o tema marcado muda junto com o celular. */
export function celularMudouDeCor() {
  if (estado.tela.nome === 'temas') prova(estado.tela.provando);
}

/** tela.de é de onde a pessoa veio: cuidados ou conta. tela.provando é o tema que pinta a página, ainda sem guardar. Quem sai da tela volta para o que está guardado. */
export const temas = {
  nome: 'temas',
  desenha: (mostrando) => desenha({ ...mostrando, naTela: temaNaTela(mostrando.tela.provando) }),
  aoTocar: {
    'abre-temas'() { vaiPara({ nome: 'temas', provando: estado.caderno.settings.theme || 'auto', de: estado.tela.nome }); },
    'prova-tema'({ dataset }) { prova(dataset.v); },
    /** Desligar não troca a cor: fica marcado o tema que o celular tinha escolhido. */
    'junta-com-celular'() { prova(estado.tela.provando === 'auto' ? temaNaTela('auto') : 'auto'); },
    'usa-tema'() {
      const { provando, de } = estado.tela;
      if (estado.caderno.settings.theme !== provando) mudaAjustes({ theme: provando });
      vaiPara({ nome: de });
    },
  },
};
