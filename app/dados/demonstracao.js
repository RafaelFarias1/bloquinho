// Modo demonstração: abre com ?demo no endereço, sem conta e sem nuvem.
// ?demo=novo começa de novo com o caderno de exemplo.
import { NOMES, apaga, guarda, le } from './aparelho.js';
import { marcaConviteFechado } from './convite.js';
import { cadernoDeExemplo } from './exemplo.js';

const PESSOA = { id: 'demo', email: 'demo@bloquinho.app' };

export const pediuDemonstracao = (busca) => new URLSearchParams(busca).has('demo');

/** Responde como a Nuvem, sem falar com ninguém. */
export const nuvemDeMentira = {
  deMentira: true,
  pronta: true,
  recuperando: false,
  erroDoLink: null,
  explicaErro: () => 'Modo demonstração: nada sai do aparelho.',
  criaConta: async () => ({ pessoa: PESSOA, jaEntrou: true }),
  entra: async () => PESSOA,
  sai: async () => {},
  mandaLinkDaSenha: async () => {},
  trocaSenha: async () => PESSOA,
  escutaEntrada: () => {},
  quemEntrou: () => PESSOA,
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
  const guardado = NOMES.caderno(PESSOA.id);
  marcaConviteFechado();
  if (new URLSearchParams(busca).get('demo') === 'novo') {
    apaga(guardado);
    apaga(NOMES.serie(PESSOA.id));
  }
  if (!le(guardado)) guarda(guardado, cadernoDeExemplo(Date.now()));
}
