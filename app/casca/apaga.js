// Passa a borracha e só depois muda o que está guardado.
import { passaBorracha } from '../pecas/borracha.js';
import { estado } from './estado.js';

export async function apagaComBorracha(elemento, jeito, depois) {
  if (estado.ocupado) return;
  estado.ocupado = true;
  try {
    await passaBorracha(elemento, jeito);
  } finally {
    estado.ocupado = false;
  }
  depois();
}
