// O anel de um dia do mês: uma parte para cada assunto ligado, todas do mesmo tamanho, ou inteiro, para um assunto só.
import { html } from '../../pecas/html.js';

const RAIO = 16.5, VOLTA = 2 * Math.PI * RAIO;
/** O espaço entre duas partes, contando as pontas redondas, e quanto a primeira gira para ele ficar no alto. */
const VAO = 8, MEIO_VAO = 13;

const circulo = (classe, resto = '') => html`<circle class="${classe}" cx="20" cy="20" r="${RAIO}"${resto}/>`;
const desenho = (dentro) => html`<svg viewBox="0 0 40 40" aria-hidden="true">${dentro}</svg>`;

/** partes é uma lista de { id, cheia }. */
export function anelEmPartes(partes) {
  const traco = VOLTA / partes.length - VAO;
  return desenho(partes.map(({ id, cheia }, i) => circulo(`parte-do-anel assunto--${id}${cheia ? ' is-cheia' : ''}`,
    html` stroke-dasharray="${traco.toFixed(1)} ${(VOLTA - traco).toFixed(1)}" transform="rotate(${Math.round((360 / partes.length) * i - 90 + MEIO_VAO)} 20 20)"`)));
}

/** cor é a classe que diz a cor, como cor-up, ou '' para o anel apagado. */
export const anelInteiro = (cor) => desenho(circulo(`anel-inteiro${cor ? ` is-cheia ${cor}` : ''}`));
