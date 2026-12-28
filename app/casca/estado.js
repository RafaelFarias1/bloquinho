// O que o app está mostrando agora. O que a pessoa anotou mora em dados/caderno.js.
import { caderno } from '../dados/caderno.js';

/** modo: entrar, criar, esqueci, enviado ou senha-nova. */
export const entradaEmBranco = () => ({ modo: 'entrar', email: '', celular: '', senha: '', erro: '', recado: '', ocupada: false });

export const estado = {
  caderno,
  /** A tela aberta: { nome } e o que ela precisa, como wid (treino), eid (exercício), mes e dia. */
  tela: { nome: 'hoje' },
  /** A série em andamento. É o mesmo formato que fica guardado no aparelho. */
  serie: null,
  /** A folha de baixo aberta: { nome } e o que a pessoa já preencheu nela. */
  folha: null,
  instalarAberto: false,
  entrada: entradaEmBranco(),
  /** A pessoa abriu o link de "esqueci a senha". */
  trocandoSenha: false,
  troca: { situacao: 'ok', faltando: 0 },
  /** Os treinos da conta: buscando, sem-internet (não deu para buscar) ou pronta. */
  chegada: 'pronta',
  /** Está olhando se algo mudou na conta. A tela Hoje espera o fim para dizer que o fogo apagou ou que é hora do deload. */
  conferindo: false,
};
