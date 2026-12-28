// Quem marcou "Vou dormir" e ainda não acordou vê a tela Dormindo. Depois da hora de acordar, vê a pergunta.
import { sonoLigado } from '../nucleo/hora-de-dormir.js';
import { passouDaHora, sonosAbertos } from '../nucleo/sono.js';

/** A tela para abrir no lugar da que a pessoa pediu, ou null. Com o Sono desligado, a noite aberta espera ele ser ligado de novo. */
export function telaDoSonoAberto(caderno) {
  const agora = Date.now(), [sono] = sonoLigado(caderno) ? sonosAbertos(caderno, agora) : [];
  if (!sono) return null;
  return { nome: passouDaHora(sono, agora) ? 'que-horas-acordou' : 'dormindo' };
}
