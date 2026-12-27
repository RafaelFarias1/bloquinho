// A folha vira na lombada ao trocar de tela.
import { menosMovimento } from '../pecas/movimento.js';

/** sentido: 'fwd' para ir mais fundo, 'back' para voltar ou null para trocar sem virar. */
export function viraFolha(troca, sentido) {
  if (!document.startViewTransition || menosMovimento() || !sentido || document.visibilityState === 'hidden') {
    troca();
    return;
  }
  const pagina = document.documentElement;
  let trocou = false;
  const trocaUmaVez = () => {
    if (trocou) return;
    trocou = true;
    troca();
  };
  const acaba = () => {
    delete pagina.dataset.nav;
    trocaUmaVez();
  };
  pagina.dataset.nav = sentido;
  try {
    // tocar rápido entre telas (ou a virada ser pulada) não pode deixar a tela parada: ela muda do mesmo jeito
    const virada = document.startViewTransition(trocaUmaVez);
    virada.ready.catch(() => {});
    virada.updateCallbackDone.catch(trocaUmaVez);
    virada.finished.then(acaba, acaba);
  } catch {
    acaba();
  }
}
