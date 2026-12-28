// O tema: Floresta (dark), Menta (light), Noite, Céu ou junto com o celular (auto). Vale para a conta e fica lembrado no aparelho,
// para o script do index.html acertar a cor antes de a página aparecer.
import { NOMES, guarda, le } from '../dados/aparelho.js';
import { caderno } from '../dados/caderno.js';
import { estado } from './estado.js';

/** Os mesmos números estão no index.html, que pinta a barra do celular antes de o app chegar. */
const FUNDO = { light: '#d3efdf', dark: '#10312d', noite: '#1e1940', ceu: '#cbe4ff' };
const escuroNoCelular = () => matchMedia('(prefers-color-scheme: dark)');

/** O tema que aparece de verdade: junto com o celular, é o Floresta ou o Menta. */
export const temaNaTela = (tema) => (tema === 'auto' ? (escuroNoCelular().matches ? 'dark' : 'light') : tema);
/** Roda quando o celular passa do claro para o escuro, ou o contrário. */
export const quandoCelularMudarDeCor = (funcao) => escuroNoCelular().addEventListener?.('change', funcao);

/** A barra do celular acompanha o fundo da tela. O tema que a pessoa só está provando pinta, mas não fica guardado. */
export function aplicaTema() {
  const { provando } = estado.tela;
  const tema = provando || (caderno.pessoa ? caderno.settings.theme : le(NOMES.tema)) || 'auto';
  const pagina = document.documentElement;
  if (tema in FUNDO) pagina.dataset.theme = tema;
  else delete pagina.dataset.theme;
  for (const barra of document.querySelectorAll('meta[name="theme-color"]')) {
    barra.content = FUNDO[tema] || (/dark/.test(barra.media) ? FUNDO.dark : FUNDO.light);
  }
  if (caderno.pessoa && !provando) guarda(NOMES.tema, tema);
}
