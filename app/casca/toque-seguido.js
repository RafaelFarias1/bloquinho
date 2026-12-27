// O botão grande fica no mesmo lugar de uma tela para a outra: dois toques seguidos valem um.
export const TOQUE_SEM_QUERER = 400;
let segurando = false;

/** Nenhum toque responde até passar o tempo de um segundo toque sem querer. */
export function seguraToques() {
  segurando = true;
  setTimeout(() => { segurando = false; }, TOQUE_SEM_QUERER);
}

export const segurandoToques = () => segurando;
