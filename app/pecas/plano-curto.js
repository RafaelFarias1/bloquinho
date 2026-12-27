// O plano de um exercício numa linha: "3 × 10, 40 kg".
import { numero } from '../nucleo/numeros.js';
import { planoDeHoje } from '../nucleo/plano.js';
import { configuracao, resumoCurto } from '../nucleo/tecnicas.js';
import { html } from './html.js';

export function planoCurto(caderno, exercicio) {
  const { carga } = planoDeHoje(caderno, exercicio);
  return html`${resumoCurto(configuracao(exercicio))}${carga ? html`, <b>${numero(carga)} kg</b>` : ''}`;
}
