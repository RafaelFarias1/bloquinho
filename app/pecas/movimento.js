// O que todo movimento usa.
/** A pessoa pediu menos movimento no celular: nada anima e tudo aparece pronto. */
export const menosMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export const comecaDevagar = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Começa de novo uma animação de CSS. */
export function repete(elemento, classe) {
  elemento.classList.remove(classe);
  void elemento.offsetWidth;
  elemento.classList.add(classe);
}
