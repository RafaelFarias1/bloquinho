// No que o Kilo ajuda: o que está ligado aparece na tela Hoje. Daqui se vai ao tema e à conta.
import { aguaDoDia, aguaLigada } from '../../nucleo/agua.js';
import { comidaLigada } from '../../nucleo/comida.js';
import { chaveDoDia } from '../../nucleo/datas.js';
import { metaEscolhida } from '../../nucleo/fogo.js';
import { habitosDe, habitosLigados } from '../../nucleo/habitos.js';
import { horaDeAcordar, horaEscrita, sonoLigado } from '../../nucleo/hora-de-dormir.js';
import { plural } from '../../nucleo/palavras.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { chave } from '../../pecas/chave.js';
import { corDoCuidado } from '../../pecas/cor-do-cuidado.js';
import { html } from '../../pecas/html.js';
import { quem } from '../../pecas/quem.js';

const nomeDoCuidado = (qual, nome, quanto) => html`${corDoCuidado(qual)}<b>${nome}<small>${quanto}</small></b>`;

/** Tocar na linha abre a lista, e só a chave liga e desliga. */
function linhaDosHabitos(caderno, hoje) {
  const habitos = habitosDe(caderno, hoje), quais = habitos.length > 1 ? `${habitos.length} hábitos` : habitos[0]?.nome ?? 'Nenhum ainda';
  return html`<div class="cuidado"><button class="abre-o-cuidado" data-a="abre-habitos">${nomeDoCuidado('habitos', 'Hábitos', quais)}</button>
        ${chave('liga-habitos', html`<b class="sr">Mostrar os hábitos na tela Hoje</b>`, habitosLigados(caderno), { menor: true })}</div>`;
}

export function desenha({ caderno, agora }) {
  const hoje = chaveDoDia(agora), { meta } = aguaDoDia(caderno, hoje);
  return html`<section class="tela tela--cuidados">
    ${quem('No que eu te ajudo?', 'Só aparece o que você ligar.')}
    <div class="cuidados entra">
      <p class="cuidado">${nomeDoCuidado('treino', 'Treino', `${plural(metaEscolhida(caderno, agora), 'vez', 'vezes')} na semana`)}</p>
      <div class="cuidado">${chave('liga-agua', nomeDoCuidado('agua', 'Água', `${meta} copos por dia`), aguaLigada(caderno), { menor: true })}</div>
      <div class="cuidado">${chave('liga-comida', nomeDoCuidado('comida', 'Comida', 'Sem contar caloria'), comidaLigada(caderno), { menor: true })}</div>
      <div class="cuidado">${chave('liga-sono', nomeDoCuidado('sono', 'Sono', `Acordar às ${horaEscrita(horaDeAcordar(caderno))}`), sonoLigado(caderno), { menor: true })}</div>
      ${linhaDosHabitos(caderno, hoje)}
    </div>
    <div class="entra">${botaoGrande('abre-temas', 'Escolher o tema')}</div>
    ${botaoLiso('abre-conta', 'Minha conta', { classe: ' entra' })}
  </section>`;
}
