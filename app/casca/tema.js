// Tema automático (segue o celular), claro ou escuro. Vale para a conta e fica lembrado no aparelho,
// para o script do index.html acertar a cor antes de a página aparecer.
import { NOMES, guarda, le } from '../dados/aparelho.js';
import { caderno } from '../dados/caderno.js';

const CAPA = { light: '#172e6c', dark: '#0a1229' }, FUNDO_DO_KILO = { light: '#d3efdf', dark: '#10312d' };

/** A barra do celular acompanha o fundo da tela: o do Kilo ou a capa do caderno. */
export function aplicaTema(kilo = false) {
  const cor = kilo ? FUNDO_DO_KILO : CAPA;
  const tema = (caderno.pessoa ? caderno.settings.theme : le(NOMES.tema)) || 'auto';
  const pagina = document.documentElement;
  if (tema in cor) pagina.dataset.theme = tema;
  else delete pagina.dataset.theme;
  for (const barra of document.querySelectorAll('meta[name="theme-color"]')) {
    barra.content = cor[tema] || (/dark/.test(barra.media) ? cor.dark : cor.light);
  }
  if (caderno.pessoa) guarda(NOMES.tema, tema);
}
