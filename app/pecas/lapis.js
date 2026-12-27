// O lápis: contorna um quadro novo, e o conteúdo aparece escrito.
import { limita } from '../nucleo/numeros.js';
import { html } from './html.js';
import { comecaDevagar, menosMovimento } from './movimento.js';
import { sorteia } from './sorteio.js';

const SVG = 'http://www.w3.org/2000/svg';
export const LAPIS = html`<g transform="rotate(35)" stroke="#1b1c21" stroke-width="1.6" stroke-linejoin="round"><rect x="-5" y="-57" width="10" height="7" rx="2" fill="#ff9fb3"/><rect x="-5" y="-50" width="10" height="6" fill="#b9bdc7"/><rect x="-5" y="-44" width="10" height="32" fill="#ffcf3f"/><path d="M-1.6 -44V-12M1.6 -44V-12" stroke-width="1" opacity=".3"/><path d="M-5 -12H5L0 0Z" fill="#f1d3a6"/><path d="M-1.9 -4.6H1.9L0 0Z" fill="#2b2c33" stroke="none"/></g>`;

function contornoTremido(l, a, semente) {
  const t = (k) => (sorteia(semente + k) - 0.5) * 4;
  const p = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  return `M${p(8 + t(1), 1 + t(2))}`
    + `C${p(l * 0.35, -1 + t(3))} ${p(l * 0.7, 2 + t(4))} ${p(l - 3 + t(5), 1 + t(6))}`
    + `C${p(l + 1 + t(7), a * 0.35)} ${p(l - 1 + t(8), a * 0.7)} ${p(l + t(9), a - 2 + t(10))}`
    + `C${p(l * 0.65, a + 1 + t(11))} ${p(l * 0.3, a - 1 + t(12))} ${p(2 + t(13), a + t(14))}`
    + `C${p(-1 + t(15), a * 0.65)} ${p(1 + t(16), a * 0.3)} ${p(t(17), 6 + t(18))}`
    + `Q${p(1, 0)} ${p(22 + t(19), -2 + t(20))}`;
}

function criaDesenho(largura, altura) {
  const desenho = document.createElementNS(SVG, 'svg'), linha = document.createElementNS(SVG, 'path'), lapis = document.createElementNS(SVG, 'g');
  desenho.setAttribute('class', 'draw-svg');
  desenho.setAttribute('aria-hidden', 'true');
  desenho.setAttribute('viewBox', `-12 -12 ${largura + 24} ${altura + 24}`);
  linha.setAttribute('class', 'draw-line');
  linha.setAttribute('d', contornoTremido(largura, altura, Math.random() * 1000));
  lapis.setAttribute('class', 'pencil');
  lapis.innerHTML = html`<g transform="scale(.8)">${LAPIS}</g>`;
  desenho.append(linha, lapis);
  return { desenho, linha, lapis };
}

/** Desenha o contorno do quadro com o lápis e revela o que está dentro. */
export function desenhaQuadro(quadro, { espera = 0, duracao = 750 } = {}) {
  if (!quadro?.offsetWidth || !quadro.offsetHeight || menosMovimento() || quadro.querySelector(':scope > .draw-svg')) return;
  const { desenho, linha, lapis } = criaDesenho(quadro.offsetWidth, quadro.offsetHeight);
  quadro.classList.add('is-drawing');
  quadro.append(desenho);
  const tamanho = linha.getTotalLength(), inicio = performance.now() + espera;
  linha.style.strokeDasharray = `${tamanho} ${tamanho}`;
  linha.style.strokeDashoffset = tamanho;
  const passo = (agora) => {
    const t = limita((agora - inicio) / duracao, 0, 1), andou = comecaDevagar(t);
    linha.style.strokeDashoffset = tamanho * (1 - andou);
    const ponta = linha.getPointAtLength(tamanho * andou);
    lapis.setAttribute('transform', `translate(${ponta.x.toFixed(1)} ${ponta.y.toFixed(1)})`);
    if (t > 0.4) quadro.classList.add('is-revealing');
    if (t < 1) {
      requestAnimationFrame(passo);
      return;
    }
    lapis.classList.add('lift');
    setTimeout(() => {
      desenho.classList.add('fade');
      quadro.classList.remove('is-drawing', 'is-revealing');
    }, 180);
    setTimeout(() => desenho.remove(), 520);
  };
  requestAnimationFrame(passo);
}

/** Cada linha aparece como se fosse escrita, uma depois da outra. */
export function escreveLinhas(linhas) {
  if (menosMovimento()) return;
  linhas.forEach((linha, i) => {
    linha.style.animationDelay = `${i * 110}ms`;
    linha.classList.add('write-in');
    linha.addEventListener('animationend', () => {
      linha.classList.remove('write-in');
      linha.style.animationDelay = '';
    }, { once: true });
  });
}

/** O traço embaixo do campo se risca. */
export function riscaCampo(campo) {
  if (!campo || menosMovimento()) return;
  campo.classList.add('line-in');
  setTimeout(() => campo.classList.remove('line-in'), 900);
}
