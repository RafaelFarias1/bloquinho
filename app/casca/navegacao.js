// Ir de uma tela para outra.
import { ABAS, lugarDaAba } from '../pecas/abas.js';
import { menosMovimento } from '../pecas/movimento.js';
import { esqueceToque } from './confirma.js';
import { desenha } from './desenho.js';
import { estado } from './estado.js';
import { telaDe } from './registro.js';
import { viraFolha } from './virada.js';

/** A ordem das folhas: ir para uma mais funda vira a folha, voltar traz de volta. */
const FUNDURA = { entrar: 0, caderno: 0, calendario: 0.4, conta: 0.8, treino: 1, editar: 1.5, serie: 2, historico: 2 };

export function vaiPara(tela) {
  const de = FUNDURA[estado.tela.nome], para = FUNDURA[tela.nome];
  const troca = () => {
    estado.tela = tela;
    esqueceToque();
    window.scrollTo(0, 0);
    desenha();
  };
  // a folha vira a partir do topo, então sobe antes de virar
  if (de !== para) window.scrollTo(0, 0);
  viraFolha(troca, de === para ? null : para > de ? 'fwd' : 'back');
}

export function abreAba(nome) {
  telaDe(nome).aoAbrir?.();
  vaiPara({ nome });
}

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
  if (sentido < 0 && daBeirada) document.querySelector('#app .link--back')?.click();
}
