// O plano de um exercício numa linha: "3 × 10, 40 kg".
import { numero } from '../nucleo/numeros.js';
import { planoDeHoje } from '../nucleo/plano.js';
import { configuracao, resumoCurto } from '../nucleo/tecnicas.js';
import { html } from './html.js';

/** leve é na semana de deload, com metade das séries. */
export function planoCurto(caderno, exercicio, leve = false) {
  const { carga } = planoDeHoje(caderno, exercicio);
  return html`${resumoCurto(configuracao(exercicio, leve))}${carga ? html`, <b>${numero(carga)} kg</b>` : ''}`;
}
