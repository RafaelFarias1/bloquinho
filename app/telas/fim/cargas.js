// O peso da próxima vez de cada exercício do treino.
import { numero } from '../../nucleo/numeros.js';
import { cargasDaProximaVez } from '../../nucleo/proxima-vez.js';
import { html } from '../../pecas/html.js';
import { ICONE } from '../../pecas/icones.js';

const nova = ({ nome, de, para }) => html`<p class="linha"><span>${nome}</span><span class="muda">${numero(de)}${ICONE.seta}<b class="conquista">${numero(para)} kg</b></span></p>`;
const mesma = ({ nome, para }) => html`<p class="linha"><span>${nome}</span><b>${numero(para)} kg</b></p>`;
const grupo = (titulo, linha, cargas) => (cargas.length ? html`<h2>${titulo}</h2>${cargas.map(linha)}` : '');

function osOutros(quantos) {
  if (!quantos) return '';
  return html`<p>${quantos === 1 ? 'O outro fica igual.' : `Os outros ${quantos} ficam iguais.`}</p>`;
}

/** porExtenso escreve também os que ficam iguais, um por um: é o que importa num dia fraco. */
export function cartaoDasCargas(registros, porExtenso) {
  const { sobem, ficam, baixam } = cargasDaProximaVez(registros), mudam = sobem.length + baixam.length;
  if (!mudam && !ficam.length) return '';
  const repetem = porExtenso || !mudam;
  return html`<div class="cartao cargas entra">
      ${repetem ? grupo('Na próxima, repete o peso', mesma, ficam) : ''}
      ${grupo('Na próxima, põe mais', nova, sobem)}
      ${grupo('Na próxima, baixa o peso', nova, baixam)}
      ${repetem ? '' : osOutros(ficam.length)}
    </div>`;
}
