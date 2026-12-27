// O convite para pôr o app na tela de início: quem fechou uma vez não vê de novo sozinho.
import { NOMES, guarda, le } from './aparelho.js';

export const marcaConviteFechado = () => guarda(NOMES.avisoDeInstalar, '1');

export const conviteJaFoiFechado = () => Boolean(le(NOMES.avisoDeInstalar));
