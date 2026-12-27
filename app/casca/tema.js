// Tema automático (segue o celular), claro ou escuro. Vale para a conta e fica lembrado no aparelho,
// para o script do index.html acertar a cor antes de a página aparecer.
import { NOMES, guarda, le } from '../dados/aparelho.js';
import { caderno } from '../dados/caderno.js';

const FUNDO = { light: '#d3efdf', dark: '#10312d' };

/** A barra do celular acompanha o fundo da tela. */
export function aplicaTema() {
  const tema = (caderno.pessoa ? caderno.settings.theme : le(NOMES.tema)) || 'auto';
  const pagina = document.documentElement;
  if (tema in FUNDO) pagina.dataset.theme = tema;
  else delete pagina.dataset.theme;
  for (const barra of document.querySelectorAll('meta[name="theme-color"]')) {
    barra.content = FUNDO[tema] || (/dark/.test(barra.media) ? FUNDO.dark : FUNDO.light);
  }
  if (caderno.pessoa) guarda(NOMES.tema, tema);
}
