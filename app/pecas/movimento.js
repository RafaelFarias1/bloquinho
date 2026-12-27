// O que todo movimento usa.
/** A pessoa pediu menos movimento no celular: nada anima e tudo aparece pronto. */
export const menosMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Acerta o compasso do que se repete sem parar: redesenhada, a tela continua de onde estava em vez de dar um tranco. */
export function emCompasso() {
  for (const movimento of document.getAnimations?.() ?? []) {
    if (movimento.effect?.getTiming().iterations === Infinity) movimento.startTime = 0;
  }
}
