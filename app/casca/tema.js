// Tema automático (segue o celular), claro ou escuro. Vale para a conta e fica lembrado no aparelho,
// para o script do index.html acertar a cor antes de a página aparecer.
import { NOMES, guarda, le } from '../dados/aparelho.js';
import { caderno } from '../dados/caderno.js';

const COR_DA_BARRA = { light: '#172e6c', dark: '#0a1229' };

export function aplicaTema() {
  const tema = (caderno.pessoa ? caderno.settings.theme : le(NOMES.tema)) || 'auto';
  const pagina = document.documentElement;
  if (tema in COR_DA_BARRA) pagina.dataset.theme = tema;
  else delete pagina.dataset.theme;
  for (const barra of document.querySelectorAll('meta[name="theme-color"]')) {
    barra.content = COR_DA_BARRA[tema] || (/dark/.test(barra.media) ? COR_DA_BARRA.dark : COR_DA_BARRA.light);
  }
  if (caderno.pessoa) guarda(NOMES.tema, tema);
}
