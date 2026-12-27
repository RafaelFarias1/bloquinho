// O que o celular toca, fala e vibra em cada momento da série.
import { maiuscula } from '../nucleo/palavras.js';
import { bipe, liberaSom } from './som.js';
import { fala, liberaVoz } from './voz.js';

const vibra = (ritmo) => navigator.vibrate?.(ritmo);

/** ligado são os ajustes da pessoa: sound e voice. unidade é a palavra da vez, série ou bloco. */
export function avisa(momento, ligado, { n = 0, ultimo = false, unidade = null } = {}) {
  const toca = (...som) => ligado.sound && bipe(...som);
  const diz = (...frase) => ligado.voice && fala(...frase);
  const vez = () => `${maiuscula(unidade.um)} ${n}. Vai!`;
  const MOMENTOS = {
    comeca() { toca(880, 0.14); diz(ultimo ? unidade.unico : vez(), 150); },
    cronometro() { toca(880, 0.14); diz('Valendo!', 150); },
    descansa() { toca(520, 0.09, 0.16); },
    faltaPouco() { toca(760, 0.08); },
    volta() { toca(1180, 0.3, 0.28); vibra([180, 80, 180]); diz(ultimo ? 'Último bloco! Até a falha!' : vez(), 330); },
    meta() { toca(1180, 0.3, 0.28); vibra([180, 80, 180]); diz('Meta batida!', 330); },
    acabou() { toca(880, 0.12); setTimeout(() => toca(1320, 0.22), 150); vibra(300); diz(unidade.fimFalado, 420); },
  };
  MOMENTOS[momento]();
}

export function liberaAvisos() {
  liberaSom();
  liberaVoz();
}
