// O que o app está mostrando agora. O que a pessoa anotou mora em dados/caderno.js.
import { caderno } from '../dados/caderno.js';

/** modo: entrar, criar, esqueci, enviado ou senha-nova. */
export const entradaEmBranco = () => ({ modo: 'entrar', email: '', celular: '', senha: '', erro: '', recado: '', ocupada: false });

export const estado = {
  caderno,
  /** A tela aberta: { nome } e o que ela precisa, como wid (treino), eid (exercício), mes e dia. */
  tela: { nome: 'caderno' },
  /** A série em andamento. É o mesmo formato que fica guardado no aparelho. */
  serie: null,
  /** A folha de baixo aberta: { nome } e o que a pessoa já preencheu nela. */
  folha: null,
  instalarAberto: false,
  entrada: entradaEmBranco(),
  /** A pessoa abriu o link de "esqueci a senha". */
  trocandoSenha: false,
  troca: { situacao: 'ok', faltando: 0 },
  /** O que acabou de acontecer, para animar uma vez só. */
  recente: { treino: null, exercicios: new Set(), feito: null, fechou: false },
  /** A borracha está trabalhando. */
  ocupado: false,
};
