// As demonstrações, sem conta e sem nuvem. Cada uma guarda num caderno só dela.
// ?demo abre com quatro semanas de treino e um hábito, e ?demo=novo começa essa de novo.
// ?demo=conta-nova começa sempre como uma conta que acabou de ser criada, só com o treino de exemplo.
// As do fogo (?demo=fogo-cresce, deload e fogo-apagou), as da meta (?demo=meta-nova, meta-anilha, meta-cheia e meta-prazo),
// as da água (?demo=agua-manha, agua-metade e agua-quase), as do sono (?demo=sono-noite, sono-dormindo e sono-faltou),
// as da comida (?demo=comida-livre, comida-dieta e comida-quase) e as da cara do Kilo (?demo=cara-forte, cara-sede, cara-fome, cara-sono,
// cara-sede-fome, cara-sede-sono, cara-fome-sono e cara-tudo)
// também começam sempre do mesmo ponto: veja historias.js.
import { NOMES, apaga, guarda, le } from './aparelho.js';
import { marcaConviteFechado } from './convite.js';
import { cadernoDeExemplo } from './exemplo.js';
import { marcasDeExemplo } from './habitos-de-exemplo.js';
import { aguaDaHistoria, cadernoDaHistoria, comidaDaHistoria, ehHistoria, sonoDaHistoria } from './historias.js';

const PESSOA = { id: 'demo', email: 'demo@kilo.app' }, CONTA_NOVA = { id: 'demo-conta-nova', email: 'nova@kilo.app' };

let pessoa = PESSOA;

export const pediuDemonstracao = (busca) => new URLSearchParams(busca).has('demo');

/** Responde como a Nuvem, sem falar com ninguém. */
export const nuvemDeMentira = {
  deMentira: true,
  pronta: true,
  recuperando: false,
  erroDoLink: null,
  explicaErro: () => 'Modo demonstração: nada sai do aparelho.',
  criaConta: async () => ({ pessoa, jaEntrou: true }),
  entra: async () => pessoa,
  sai: async () => {},
  mandaLinkDaSenha: async () => {},
  trocaSenha: async () => pessoa,
  escutaEntrada: () => {},
  quemEntrou: () => pessoa,
};

/** Responde como a Troca, sem subir nem descer nada. */
export const trocaDeMentira = {
  comeca: () => {},
  para: () => {},
  esquece: () => {},
  faltando: () => 0,
  perdeAoSair: () => 0,
  ajustesPorSubir: () => null,
  busca: async () => ({ ok: true, mudou: false, contaVazia: false }),
  agenda: () => {},
  sobe: async () => {},
  desdeAUltimaBusca: () => 0,
};

/** Responde como a TrocaDosCuidados, também sem falar com ninguém. */
export const cuidadosDeMentira = { comeca: () => {}, para: () => {}, agenda: () => {}, sobe: async () => {} };

const pessoaDa = (qual) => {
  if (qual === 'conta-nova') return CONTA_NOVA;
  return ehHistoria(qual) ? { id: `demo-${qual}`, email: PESSOA.email } : PESSOA;
};

export function preparaExemplo(busca) {
  const qual = new URLSearchParams(busca).get('demo'), temHistoria = ehHistoria(qual);
  pessoa = pessoaDa(qual);
  const guardado = NOMES.caderno(pessoa.id);
  marcaConviteFechado();
  if (pessoa !== PESSOA || qual === 'novo') {
    apaga(guardado);
    apaga(NOMES.serie(pessoa.id));
    apaga(NOMES.cuidados(pessoa.id));
    apaga(NOMES.sono(pessoa.id));
    apaga(NOMES.comida(pessoa.id));
    apaga(NOMES.habitos(pessoa.id));
  }
  if (temHistoria) {
    guarda(NOMES.cuidados(pessoa.id), aguaDaHistoria(qual, Date.now()));
    guarda(NOMES.sono(pessoa.id), sonoDaHistoria(qual, Date.now()));
    guarda(NOMES.comida(pessoa.id), comidaDaHistoria(qual, Date.now()));
  }
  // na conta nova, quem põe o treino de exemplo é o próprio app
  if (pessoa === CONTA_NOVA || le(guardado)) return;
  guarda(guardado, temHistoria ? cadernoDaHistoria(qual, Date.now()) : cadernoDeExemplo(Date.now()));
  if (!temHistoria) guarda(NOMES.habitos(pessoa.id), marcasDeExemplo(Date.now()));
}
