// A semana ou o mês, com o dia escolhido logo abaixo. A aba abre na semana.
import { assuntosLigados } from '../../nucleo/assuntos.js';
import { chaveDoDia } from '../../nucleo/datas.js';
import { html } from '../../pecas/html.js';
import { desenhaMes } from './mes.js';
import { desenhaSemana } from './semana.js';

/** Até a conta responder uma vez, o aparelho pode não ter os dias antigos: sem isto, eles pareceriam vazios. */
const faltaChegar = (caderno) => (!caderno.veioTudo && assuntosLigados(caderno).length > 1
  ? html`<p class="dica entra">Os dias antigos ainda estão vindo da sua conta. Precisa de internet.</p>` : '');

/** tela tem ver, 'mes' ou nada para a semana; semana, o domingo dela, ou mes, sem eles é a de agora; dia, o que está aberto; e filtro, o assunto do mês. */
export function desenha({ caderno, tela, agora }) {
  const mostrando = { caderno, tela, agora, hoje: chaveDoDia(agora), recado: faltaChegar(caderno) };
  return tela.ver === 'mes' ? desenhaMes(mostrando) : desenhaSemana(mostrando);
}
