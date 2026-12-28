// A dieta da pessoa: o que ela come em cada refeição, todo dia. O app não conta caloria nem recomenda nada.
// settings.dieta tem cada refeição com a hora da última mudança: { almoco: { alimentos: [{ nome, quanto }], quando } }.
// settings.segueDieta tem { valor, quando }. Sem ele, a pessoa ainda não respondeu se já segue uma dieta.
// Quem para de seguir não perde a lista: só o valor muda.
import { REFEICOES } from './comida.js';

export const respondeuDaDieta = ({ settings }) => Boolean(settings.segueDieta);
export const segueDieta = ({ settings }) => settings.segueDieta?.valor === true;

/** Os alimentos de cada refeição, com ou sem alguém seguindo: { cafe: [], almoco: [{ nome, quanto }], ... }. */
export const listasDaDieta = ({ settings }) => Object.fromEntries(REFEICOES.map(({ id }) => [id, settings.dieta?.[id]?.alimentos ?? []]));
export const temAlimento = (listas) => Object.values(listas).some((alimentos) => alimentos.length > 0);

/** Um alimento por linha, e o que vem depois da primeira vírgula é a quantidade: "Arroz, 4 colheres". */
export function separaAlimentos(texto) {
  return texto.split(/\r\n?|\n/).map((linha) => {
    const virgula = linha.indexOf(','), corte = virgula < 0 ? linha.length : virgula;
    const nome = linha.slice(0, corte).trim(), quanto = linha.slice(corte + 1).trim();
    return nome ? { nome, quanto } : { nome: quanto, quanto: '' };
  }).filter(({ nome }) => nome);
}

const emTexto = (alimentos) => JSON.stringify(alimentos.map(({ nome, quanto }) => [nome, quanto]));
export const mudouNaLista = (listas, antes) => REFEICOES.map(({ id }) => id).filter((id) => emTexto(listas[id]) !== emTexto(antes[id]));

/** A dieta com as listas novas. antes é como elas estavam quando a pessoa abriu: só o que ela mudou leva a hora de agora, para não desfazer o que outro aparelho mudou no resto. */
export function dietaComListas({ settings }, listas, antes, agora) {
  const { dieta = {} } = settings;
  return { ...dieta, ...Object.fromEntries(mudouNaLista(listas, antes).map((id) => [id, { alimentos: listas[id], quando: Math.max(agora, (dieta[id]?.quando ?? 0) + 1) }])) };
}

/** A dieta que não subiu espera no aparelho quando a pessoa sai da conta. Os outros ajustes se perdem, e por isso o app avisa antes. */
export const soADieta = ({ dieta, segueDieta: segue }) => ({ dieta, segueDieta: segue });
/** seeded muda junto com qualquer escolha, também com a da dieta. */
export const semADieta = ({ dieta, segueDieta: segue, seeded, ...outros }) => outros;
