// O que a água, o sono, a comida e os hábitos contam para o resto do app: a pessoa anotou algo, o aparelho não guardou ou chegou algo de outra aba.
import { pedeParaNaoLimpar } from './aparelho.js';

let aoAnotar = () => {}, aoFalhar = () => {}, novidade = false;

/** anotou roda depois de cada mudança da pessoa, para subir à conta. falhou roda se o aparelho não deixou guardar. */
export function quandoCuidar(anotou, falhou) {
  aoAnotar = anotou;
  aoFalhar = falhou;
}

export const naoGuardou = () => aoFalhar();
export function cuidou() {
  pedeParaNaoLimpar();
  aoAnotar();
}

/** O que outra aba guardou entra na memória em vários momentos, e nem sempre a tela se desenha em seguida. Isto lembra que falta mostrar. */
export const chegouNovidade = (chegou) => { novidade = novidade || chegou; };
export const temNovidade = () => novidade;
/** Diz se faltava mostrar algo, e não falta mais. */
export function mostraNovidade() {
  const tinha = novidade;
  novidade = false;
  return tinha;
}
