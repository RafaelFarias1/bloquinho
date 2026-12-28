// Os hábitos de hoje, logo abaixo da fileira de cuidados. Um toque marca o dia, e outro desmarca.
import { chaveDoDia } from '../../nucleo/datas.js';
import { foiFeito, habitosDeHoje, semanaDoHabito } from '../../nucleo/habitos.js';
import { caraNoLugar } from '../../pecas/cara-do-habito.js';
import { html } from '../../pecas/html.js';

/** O botão leva o dia e o que ele faz: na virada do dia ou com outra aba aberta, vale o que a pessoa viu. */
function habito(caderno, { id, nome, cara }, agora) {
  const hoje = chaveDoDia(agora), feito = foiFeito(caderno, id, hoje), { feitos, total } = semanaDoHabito(caderno, id, agora);
  return html`<button class="habito" data-a="marca-habito" data-h="${id}" data-d="${hoje}" data-v="${feito ? 0 : 1}" aria-pressed="${feito}">${caraNoLugar(cara)}<b>${nome}</b><span>${feitos} de ${total}</span></button>`;
}

export function osHabitos({ caderno, agora }) {
  const habitos = habitosDeHoje(caderno, agora);
  return habitos.length ? html`<div class="habitos-de-hoje entra" role="group" aria-label="Seus hábitos">${habitos.map((um) => habito(caderno, um, agora))}</div>` : '';
}
