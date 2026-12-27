// O que rolou num treino abaixo do normal, e o botão para contar ou mudar.
import { nomeDoMotivo } from '../nucleo/atividades.js';
import { lista, maiuscula } from '../nucleo/palavras.js';
import { botaoLiso } from './botoes.js';
import { html } from './html.js';

/** Os motivos e a nota numa frase, ou vazio se a pessoa ainda não contou. */
export function oQueRolou({ reasons, reasonNote }) {
  const partes = [lista((reasons || []).map(nomeDoMotivo)), reasonNote ? `“${reasonNote}”` : ''].filter(Boolean);
  return maiuscula(partes.join(' · '));
}

export const botaoDoMotivo = (rodada) => botaoLiso('abre-motivo', oQueRolou(rodada) ? 'Mudar o que rolou' : 'Contar o que rolou', { dados: html` data-s="${rodada.id}"`, classe: ' entra' });
