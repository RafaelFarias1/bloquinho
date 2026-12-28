// Mais de uma aba do app no mesmo aparelho: cada uma com a própria memória, todas com o mesmo guardado e a mesma conta.
// Cada aba carrega os arquivos de app/dados de novo, porque o caderno aberto mora na memória deles.
import { registerHooks } from 'node:module';

const DADOS = new URL('../../app/dados/', import.meta.url);
let quantas = 0;

registerHooks({
  resolve(caminho, contexto, segue) {
    const achado = segue(caminho, contexto), aba = contexto.parentURL && new URL(contexto.parentURL).searchParams.get('aba');
    return aba && achado.url.startsWith('file:') ? { ...achado, url: `${achado.url}?aba=${aba}` } : achado;
  },
});

/** Abre uma aba nova na conta da pessoa. Ela mexe nos treinos pelas mesmas funções que as telas usam. */
export async function abreAba(pessoa) {
  const aba = ++quantas, carrega = (arquivo) => import(new URL(`${arquivo}?aba=${aba}`, DADOS));
  const [dados, treinos, rodadas, cuidados, sono, comida, dieta, habitos, esperam, avisos, { Nuvem }, { Troca }, { TrocaDosCuidados }] = await Promise.all(
    ['caderno.js', 'treinos.js', 'rodadas.js', 'cuidados.js', 'sono.js', 'comida.js', 'dieta.js', 'habitos.js', 'ajustes-que-esperam.js', 'avisos-dos-cuidados.js', 'nuvem.js', 'troca.js', 'troca-dos-cuidados.js'].map(carrega),
  );
  const troca = new Troca(new Nuvem()), trocaDosCuidados = new TrocaDosCuidados(new Nuvem());
  dados.abreCaderno(pessoa);
  cuidados.abreCuidados();
  troca.comeca(pessoa.id, dados.caderno, () => {});
  return {
    ...treinos, ...rodadas, ...cuidados, ...sono, ...comida, ...dieta, ...habitos, ...esperam, ...avisos, troca, trocaDosCuidados, caderno: dados.caderno, mudaAjustes: dados.mudaAjustes, volta: () => dados.recebeDaOutraAba(),
    treino: (nome) => dados.caderno.workouts.find(({ name }) => name === nome),
    nomes: () => dados.caderno.workouts.map(({ name }) => name),
    fecha() {
      troca.para();
      trocaDosCuidados.para();
    },
  };
}
