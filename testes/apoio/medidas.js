// A conta das medidas: lê os números do estilo do app e diz quanto cada pedaço ocupa num celular, sem navegador.
import { readFileSync } from 'node:fs';

const le = (arquivo) => readFileSync(new URL(`../../app/${arquivo}`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

/** topo e pe são o que as barras do próprio celular ocupam quando o app abre pelo ícone. */
export const CELULARES = {
  'celular de 390 por 844': { altura: 844, topo: 0, pe: 0 },
  'iPhone de 390 por 844, aberto pelo ícone': { altura: 844, topo: 47, pe: 34 },
};

const TAMANHO_DAS_ABAS = le('estilo/medidas.css').match(/--tabbar-h:(\d+)px/)[1];

/** Faz a conta de um tamanho escrito no estilo, como min(108px,13dvh), e devolve em px. */
export function px(tamanho, { altura, topo, pe }, variaveis = {}) {
  const conta = tamanho
    .replaceAll('env(safe-area-inset-top,0px)', `${topo}px`).replaceAll('env(safe-area-inset-bottom,0px)', `${pe}px`)
    .replace(/var\(--([\w-]+)(?:,[^)]*)?\)/g, (_, nome) => ({ 'tabbar-h': `${TAMANHO_DAS_ABAS}px`, ...variaveis })[nome])
    .replace(/([\d.]+)dvh/g, (_, parte) => `${(parte * altura) / 100}`).replaceAll('px', '').replaceAll('calc', '')
    .replace(/\bclamp\(/g, 'entre(').replace(/\b(min|max)\(/g, 'Math.$1(');
  return new Function('entre', `return ${conta};`)((menor, valor, maior) => Math.max(menor, Math.min(valor, maior)));
}

/** O que o estilo diz de uma propriedade para um seletor. Se diz mais de uma vez, vale a última. */
export function estilo(arquivo, seletor, propriedade) {
  const valores = [...le(arquivo).matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, seletores]) => seletores.trim().split(',').includes(seletor))
    .flatMap(([, , regras]) => regras.split(';'))
    .filter((regra) => regra.trim().startsWith(`${propriedade}:`));
  return valores.at(-1)?.split(':').slice(1).join(':').trim() ?? null;
}

/** A altura de um texto com tantas linhas. */
export function alturaDoTexto(arquivo, seletor, linhas = 1) {
  const curto = estilo(arquivo, seletor, 'font')?.match(/(\d+)px\/([\d.]+)/);
  const letra = curto?.[1] ?? parseFloat(estilo(arquivo, seletor, 'font-size')), linha = curto?.[2] ?? estilo(arquivo, seletor, 'line-height');
  return letra * linha * linhas;
}

/** O que sobra em cima e embaixo, dentro de um pedaço. */
export function sobras(arquivo, seletor) {
  const [cima, , baixo = cima] = estilo(arquivo, seletor, 'padding').split(' ').map(parseFloat);
  return { cima, baixo };
}

export const VAO = parseFloat(estilo('pecas/tela.css', '.tela', 'gap'));
/** Onde a primeira coisa da tela começa. */
export const comecoDaTela = ({ topo }) => topo + sobras('pecas/tela.css', 'html[data-kilo] .sheet').cima;
export const comecoDasAbas = ({ altura, pe }) => altura - pe - TAMANHO_DAS_ABAS;

/** O balão, sem o rabinho, e o espaço que ele deixa embaixo. */
export function alturaDoBalao(linhas = 1) {
  const { cima, baixo } = sobras('pecas/balao.css', '.balao');
  return cima + alturaDoTexto('pecas/balao.css', '.balao', linhas) + baixo;
}
export const DEPOIS_DO_BALAO = parseFloat(estilo('pecas/balao.css', '.balao', 'margin-bottom'));
export const RABINHO = -parseFloat(estilo('pecas/balao.css', '.balao svg', 'bottom'));
