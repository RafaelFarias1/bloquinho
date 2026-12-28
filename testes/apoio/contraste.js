/** Quanto uma cor se destaca da outra, de 1 a 21. */
export function contraste(uma, outra) {
  const luz = (cor) => [1, 3, 5].map((i) => parseInt(cor.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((soma, c, i) => soma + c * [0.2126, 0.7152, 0.0722][i], 0);
  const [clara, escura] = [luz(uma), luz(outra)].sort((a, b) => b - a);
  return (clara + 0.05) / (escura + 0.05);
}
