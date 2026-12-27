// Sorteio que dá sempre o mesmo resultado para a mesma coisa: o carimbo torto não muda a cada desenho.
export const sorteia = (n) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

function sorteador(chave) {
  let h = 2166136261;
  for (const letra of String(chave)) {
    h ^= letra.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6D2B79F5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * O estilo de cada coisa carimbada, torta do seu jeito.
 * forca é quanto varia: 1 nos carimbos de data, menos nos pequenos.
 * idade é a tinta velha, de 0 (hoje) a 1 (30 dias ou mais): o carimbo antigo perde até 30% da tinta.
 */
export function torto(chave, forca = 1, idade = 0) {
  const sorte = sorteador(chave), entre = (a, b) => a + (b - a) * sorte();
  const giro = (sorte() < 0.5 ? -1 : 1) * entre(3, 11) * forca;
  const lado = entre(-2.5, 2.5) * forca;
  const tinta = entre(0.64, 0.94) * (1 - idade * 0.3);
  return `--hrot:${giro.toFixed(1)}deg;--hx:${lado.toFixed(1)}px;--stamp-a:${tinta.toFixed(2)}`;
}
