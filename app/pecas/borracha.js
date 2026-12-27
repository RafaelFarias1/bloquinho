// A borracha: esfrega da esquerda para a direita, solta farelo e apaga.
import { limita } from '../nucleo/numeros.js';
import { html } from './html.js';
import { comecaDevagar, menosMovimento } from './movimento.js';

/** Borracha bicolor de escola: metade vermelha, metade azul. */
const BORRACHA = html`<svg class="fx-eraser" viewBox="-30 -30 60 60" aria-hidden="true"><g transform="rotate(-16)" stroke="#1b1c21" stroke-width="1.8" stroke-linejoin="round"><path d="M-22 -10H0V10H-22a4 4 0 0 1-4-4V-6a4 4 0 0 1 4-4Z" fill="#e5484d"/><path d="M0 -10H22a4 4 0 0 1 4 4V6a4 4 0 0 1-4 4H0Z" fill="#3b78d8"/><path d="M-21 -5.5H19" stroke="#fff" stroke-width="1.6" opacity=".45" stroke-linecap="round"/></g></svg>`;

function soltaFarelo(camada, x, y) {
  const farelo = document.createElement('i');
  farelo.className = 'fx-crumb';
  farelo.style.left = `${x - 16 + Math.random() * 12}px`;
  farelo.style.top = `${y + 4 + Math.random() * 6}px`;
  camada.append(farelo);
  const lado = (Math.random() - 0.5) * 34, queda = 16 + Math.random() * 30, giro = Math.random() * 220;
  farelo.animate(
    [{ transform: 'translate(0,0) rotate(0deg)', opacity: 1 }, { transform: `translate(${lado}px,${queda}px) rotate(${giro}deg)`, opacity: 0 }],
    { duration: 500 + Math.random() * 350, easing: 'cubic-bezier(.3,.6,.6,1)', fill: 'forwards' },
  ).onfinish = () => farelo.remove();
}

function fechaEspaco(elemento) {
  const { marginTop, marginBottom, paddingTop, paddingBottom } = getComputedStyle(elemento), zero = '0px';
  elemento.style.overflow = 'hidden';
  return elemento.animate(
    [{ height: `${elemento.offsetHeight}px`, marginTop, marginBottom, paddingTop, paddingBottom },
      { height: zero, marginTop: zero, marginBottom: zero, paddingTop: zero, paddingBottom: zero }],
    { duration: 260, easing: 'ease-in', fill: 'forwards' },
  ).finished.catch(() => {});
}

function criaCamada({ left, top, width, height }) {
  const camada = document.createElement('div');
  camada.className = 'fx-layer';
  camada.style.cssText = `left:${left + scrollX}px;top:${top + scrollY}px;width:${width}px;height:${height}px`;
  camada.innerHTML = BORRACHA;
  document.body.append(camada);
  return camada;
}

/** Esfrega até o fim e devolve a borracha parada, com as partes já apagadas. */
function esfrega(camada, partes, area, duracao) {
  const borracha = camada.firstChild, inicio = performance.now(), altura = Math.min(area.height * 0.36, 110);
  const comecos = partes.map((parte) => parte.getBoundingClientRect().left - area.left);
  let ultimoFarelo = 0;
  return new Promise((pronto) => {
    const passo = (agora) => {
      const t = limita((agora - inicio) / duracao, 0, 1), onda = Math.sin(t * Math.PI * 9);
      const x = -18 + (area.width + 36) * comecaDevagar(t), y = area.height / 2 + altura * onda;
      borracha.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(onda * 10).toFixed(1)}deg)`;
      partes.forEach((parte, i) => {
        const ate = x - comecos[i];
        const mascara = `linear-gradient(90deg,transparent ${(ate - 12).toFixed(1)}px,#000 ${(ate + 20).toFixed(1)}px)`;
        parte.style.webkitMaskImage = mascara;
        parte.style.maskImage = mascara;
      });
      if (agora - ultimoFarelo > 34 && t < 0.97) {
        ultimoFarelo = agora;
        soltaFarelo(camada, x, y);
      }
      if (t < 1) requestAnimationFrame(passo);
      else pronto(borracha);
    };
    requestAnimationFrame(passo);
  });
}

/** Apaga um pedaço da tela. partes separa o que se apaga coluna por coluna. fecha tira também o espaço vazio. */
export async function passaBorracha(elemento, { duracao = 640, fecha = false, partes = null } = {}) {
  if (!elemento?.isConnected || menosMovimento()) return;
  const area = elemento.getBoundingClientRect(), camada = criaCamada(area), apagadas = partes ? [...partes] : [elemento];
  const borracha = await esfrega(camada, apagadas, area, duracao);
  for (const parte of apagadas) parte.style.visibility = 'hidden';
  borracha.classList.add('lift');
  if (fecha) await fechaEspaco(elemento);
  setTimeout(() => camada.remove(), 650);
}
