// Cada série feita de um registro: "10 × 60 kg".
import { numero } from '../nucleo/numeros.js';
import { resumoDoRegistro } from '../nucleo/progresso.js';
import { html } from './html.js';

/** Nos blocos a carga é uma só, então basta o resumo. */
export const seriesFeitas = (registro) => (registro.loads?.length && registro.reps?.length
  ? html`<p class="feitas">${registro.reps.map((reps, i) => html`<span>${reps}${registro.loads[i] ? ` × ${numero(registro.loads[i])} kg` : ' reps'}</span>`)}</p>`
  : html`<p>${resumoDoRegistro(registro, true)}</p>`);
