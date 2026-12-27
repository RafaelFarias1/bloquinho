// Ir de uma tela para outra.
import { ABAS, lugarDaAba } from '../pecas/abas.js';
import { menosMovimento } from '../pecas/movimento.js';
import { esqueceToque } from './confirma.js';
import { desenha } from './desenho.js';
import { estado } from './estado.js';

export function vaiPara(tela) {
  estado.tela = tela;
  esqueceToque();
  window.scrollTo(0, 0);
  desenha();
}

export const abreAba = (nome) => vaiPara({ nome });

/** Tocar na aba já aberta sobe até o topo. */
export function tocaNaAba(nome) {
  if (nome === estado.tela.nome) window.scrollTo({ top: 0, behavior: menosMovimento() ? 'auto' : 'smooth' });
  else abreAba(nome);
}

/** Dedo da direita para a esquerda avança de aba, e o contrário volta. Nas telas de dentro, puxar da beirada esquerda volta. */
export function deslizou(sentido, daBeirada) {
  const lugar = lugarDaAba(estado.tela.nome);
  if (lugar >= 0) {
    const aba = ABAS[lugar + sentido];
    if (aba) abreAba(aba.nome);
    return;
  }
  if (sentido < 0 && daBeirada) document.querySelector('#app [data-volta]')?.click();
}
