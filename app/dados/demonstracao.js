// As duas demonstrações, sem conta e sem nuvem. Cada uma guarda num caderno só dela.
// ?demo abre com quatro semanas de treino, e ?demo=novo começa essa de novo.
// ?demo=conta-nova começa sempre como uma conta que acabou de ser criada, só com o treino de exemplo.
import { NOMES, apaga, guarda, le } from './aparelho.js';
import { marcaConviteFechado } from './convite.js';
import { cadernoDeExemplo } from './exemplo.js';

const PESSOA = { id: 'demo', email: 'demo@bloquinho.app' }, CONTA_NOVA = { id: 'demo-conta-nova', email: 'nova@bloquinho.app' };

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
  busca: async () => ({ ok: true, mudou: false, contaVazia: false }),
  agenda: () => {},
  sobe: async () => {},
  desdeAUltimaBusca: () => 0,
};

export function preparaExemplo(busca) {
  const qual = new URLSearchParams(busca).get('demo'), ehContaNova = qual === 'conta-nova';
  pessoa = ehContaNova ? CONTA_NOVA : PESSOA;
  const guardado = NOMES.caderno(pessoa.id);
  marcaConviteFechado();
  if (ehContaNova || qual === 'novo') {
    apaga(guardado);
    apaga(NOMES.serie(pessoa.id));
  }
  // na conta nova, quem põe o treino de exemplo é o próprio app
  if (!ehContaNova && !le(guardado)) guarda(guardado, cadernoDeExemplo(Date.now()));
}
