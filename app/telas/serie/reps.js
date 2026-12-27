// Corrigir as reps de uma série.
import { html } from '../../pecas/html.js';
import { maisMenos } from '../../pecas/mais-menos.js';

export const repsDaSerie = (serie, i) => html`<div class="entra">${maisMenos({ acao: 'muda-rep', i, valor: serie.reps[i], menos: 'Tirar uma rep', mais: 'Pôr uma rep' })}</div>`;
