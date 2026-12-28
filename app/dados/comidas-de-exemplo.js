// A dieta e as refeições das demonstrações da comida. Os alimentos são os do desenho.
import { separaAlimentos } from '../nucleo/dieta.js';

const DIETA = {
  cafe: 'Ovo mexido, 2 unidades\nPão integral, 2 fatias\nBanana, 1 unidade\nCafé, sem açúcar',
  almoco: 'Arroz, 4 colheres\nFeijão, 1 concha\nFrango grelhado, 150 g\nSalada, à vontade',
  lanche: 'Iogurte, 1 pote\nAveia, 2 colheres\nMaçã, 1 unidade\nCastanhas, 1 punhado',
  janta: 'Omelete, 3 ovos\nBatata-doce, 150 g\nBrócolis, à vontade\nQueijo branco, 1 fatia',
};
const comendo = (id, comi) => separaAlimentos(DIETA[id]).map((alimento) => ({ ...alimento, comi }));

export const SEM_DIETA = { segueDieta: { valor: false, quando: 1 } };
export const SEGUE_A_DIETA = {
  segueDieta: { valor: true, quando: 1 },
  dieta: Object.fromEntries(Object.entries(DIETA).map(([id, texto]) => [id, { alimentos: separaAlimentos(texto), quando: 1 }])),
};

/** Tudo o que está na dieta, nestas refeições. */
const comeuTudo = (refeicoes) => Object.fromEntries(refeicoes.map((id) => [id, { quando: 1, lista: comendo(id, true), outra: '', noLugar: false }]));
export const DIETA_INTEIRA = comeuTudo(Object.keys(DIETA));
export const DIETA_ATE_O_ALMOCO = comeuTudo(['cafe', 'almoco']);

/** O café todo da dieta, e uma pizza no lugar do almoço. */
export const ALGUMAS = {
  ...comeuTudo(['cafe']),
  almoco: { quando: 1, lista: comendo('almoco', false), outra: 'Pizza, 2 fatias', noLugar: true },
};
export const SO_O_CAFE = { cafe: { quando: 1, como: 'normal', prato: ['fruta'] } };
export const CAFE_E_ALMOCO = { ...SO_O_CAFE, almoco: { quando: 1, como: 'caprichei', prato: ['proteina', 'salada'] } };
export const FALTA_A_JANTA = {
  ...CAFE_E_ALMOCO,
  lanche: { quando: 1, como: 'nada', prato: [] },
};
