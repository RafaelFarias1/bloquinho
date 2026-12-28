// O caminho para a dieta: quem segue uma muda a lista, e quem não segue começa por aqui.
import { segueDieta } from '../../nucleo/dieta.js';
import { botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';

export const botaoDaDieta = (caderno) => (segueDieta(caderno)
  ? botaoLiso('abre-dieta', html`${ICONE.edita}Mudar a dieta`, { classe: ' entra' })
  : botaoLiso('ja-sigo-dieta', 'Já sigo uma dieta', { classe: ' entra' }));
