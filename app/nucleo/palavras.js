// Pedaços de frase em português.
export const maiuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);

export const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

/** ['a', 'b', 'c'] vira "a, b e c". */
export function lista(itens) {
  try {
    return new Intl.ListFormat('pt-BR', { type: 'conjunction' }).format(itens.map(String));
  } catch {
    return itens.join(', ');
  }
}
