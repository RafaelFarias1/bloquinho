// Os toques e a escrita da pessoa, levados até a tela que responde.
// Na página, data-a é o nome do toque, data-in o do campo e data-f o do formulário.
import { segueEscrita } from '../pecas/campo.js';
import { desenha, desenhaSeFaltou, fechaFolha } from './desenho.js';
import { estado } from './estado.js';
import { abreAba, deslizou, tocaNaAba } from './navegacao.js';
import { registraRespostas, respostaDe } from './registro.js';
import { segurandoToques } from './toque-seguido.js';

const ehCampoDeEscrever = (elemento) => Boolean(elemento.matches?.('.field-wrap .field'));

function responde(quando, atributo, evento) {
  const elemento = evento.target.closest(`[data-${atributo}]`);
  if (!elemento) return;
  if (quando === 'envio') evento.preventDefault();
  respostaDe(quando, elemento.getAttribute(`data-${atributo}`))?.(elemento);
}

function tecla({ key, target }) {
  if (key === 'Enter' && target.matches?.('input') && !target.form) target.blur();
  if (key !== 'Escape') return;
  if (estado.instalarAberto) respostaDe('toque', 'fecha-instalar')();
  else if (estado.serie?.ask) {
    estado.serie.ask = null;
    desenha();
  } else if (estado.folha) fechaFolha();
}

let dedo = null;
function dedoDesceu({ touches, target }) {
  dedo = null;
  if (touches.length !== 1 || estado.folha || estado.instalarAberto || estado.serie?.ask || estado.ocupado) return;
  if (target.closest?.('input, textarea, .table-wrap')) return;
  dedo = { x: touches[0].clientX, y: touches[0].clientY, desde: Date.now() };
}

function dedoSubiu({ changedTouches }) {
  if (!dedo) return;
  const { x, y, desde } = dedo, lado = changedTouches[0].clientX - x, altura = changedTouches[0].clientY - y;
  dedo = null;
  if (Date.now() - desde > 700 || Math.abs(lado) < 60 || Math.abs(altura) > Math.abs(lado) * 0.6) return;
  deslizou(lado < 0 ? 1 : -1, x < 48);
}

/** Os toques que não são de uma tela só. "nada" segura o toque dentro da folha de baixo. */
const DA_CASCA = {
  nada() {},
  aba({ dataset }) { tocaNaAba(dataset.v); },
  'volta-para-hoje'() { abreAba('hoje'); },
  'fecha-folha': fechaFolha,
};

export function ligaToques() {
  registraRespostas({ aoTocar: DA_CASCA });
  document.addEventListener('click', (evento) => { if (!segurandoToques()) responde('toque', 'a', evento); });
  document.addEventListener('submit', (evento) => responde('envio', 'f', evento));
  document.addEventListener('change', (evento) => responde('mudanca', 'in', evento));
  document.addEventListener('input', (evento) => {
    responde('escrita', 'in', evento);
    if (ehCampoDeEscrever(evento.target)) segueEscrita(evento.target, true);
  });
  document.addEventListener('focusin', ({ target }) => { if (ehCampoDeEscrever(target)) segueEscrita(target, false); });
  document.addEventListener('focusout', () => setTimeout(desenhaSeFaltou, 0));
  document.addEventListener('keydown', tecla);
  document.addEventListener('touchstart', dedoDesceu, { passive: true });
  document.addEventListener('touchend', dedoSubiu, { passive: true });
}
