// A folha para anotar outra atividade num dia: corrida, futebol, jiu-jitsu.
import { ATIVIDADES, GOLPES, ehJiuJitsu } from '../../nucleo/atividades.js';
import { chaveDoDia, dataDaChave, porExtenso } from '../../nucleo/datas.js';
import { maiuscula } from '../../nucleo/palavras.js';
import { CANETA } from '../../pecas/campo.js';
import { contador } from '../../pecas/contador.js';
import { folhaDeBaixo } from '../../pecas/folha-de-baixo.js';
import { html } from '../../pecas/html.js';
import { risquinhos } from '../../pecas/risquinhos.js';

const opcaoDeKimono = (titulo, ligada, valor) => html`<button role="radio" aria-checked="${ligada}" class="tp${ligada ? ' on' : ''}" data-a="kimono" data-v="${valor}">${titulo}</button>`;

/** Jiu-jitsu tem ficha própria: kimono, rolas, golpes e o que aprendeu. */
const fichaDoJiu = ({ kimono, rolas, golpes, outrosGolpes, nota }) => html`<section class="bjj" aria-label="Diário de jiu-jitsu">
    <div class="tech-pick" role="radiogroup" aria-label="Kimono">
      ${opcaoDeKimono('de kimono', kimono, 1)}
      ${opcaoDeKimono('sem kimono', !kimono, 0)}
    </div>
    <div class="min-row"><span class="t-label">Rolas</span><span class="bjj-tally" aria-hidden="true">${rolas ? risquinhos(rolas, 0, 7) : ''}</span>
      ${contador({ acao: 'rolas', valor: rolas, menos: 'menos um rola', mais: 'mais um rola' })}</div>
    <div class="fgroup"><span class="t-label">Golpes que encaixei</span>
      <div class="tags" role="group" aria-label="Golpes que encaixei">${GOLPES.map((golpe) => html`<button class="tag" aria-pressed="${golpes.includes(golpe)}" data-a="golpe" data-v="${golpe}">${golpe}</button>`)}</div>
      <div class="field-wrap"><input id="fGolpe" class="field" data-in="outros-golpes" value="${outrosGolpes}" placeholder="outro golpe (separa por vírgula)" autocomplete="off" maxlength="120" aria-label="Outro golpe">${CANETA}</div></div>
    <div class="fgroup"><label class="t-label" for="fLearn">O que aprendi hoje</label>
      <textarea id="fLearn" class="lined" data-in="nota-da-atividade" rows="4" maxlength="600" placeholder="a passagem toreando, o ajuste do triângulo…">${nota}</textarea></div>
  </section>`;

const campoDeNota = ({ nota }) => html`<div class="fgroup"><label class="t-label" for="fNote">Nota (opcional)</label>
        <div class="field-wrap"><input id="fNote" class="field" data-in="nota-da-atividade" value="${nota}" placeholder="treino puxado, 5 rounds" autocomplete="off" maxlength="200">${CANETA}</div></div>`;

export function desenha({ folha, agora }) {
  const quando = folha.dia === chaveDoDia(agora) ? 'Hoje' : maiuscula(porExtenso(dataDaChave(folha.dia)));
  const opcao = (nome) => html`<button class="tag" data-a="escolhe-atividade" data-v="${nome}" aria-pressed="${folha.atividade === nome}">${nome}</button>`;
  return folhaDeBaixo({
    titulo: 'fsT', fecha: 'fecha-folha', parada: folha.jaSubiu, conteudo: html`<h2 id="fsT">Anotar outra atividade</h2>
      <p class="t-muted">${quando}. Jiu-jitsu, corrida, futebol, o que for.</p>
      <div class="fgroup"><label class="t-label" for="fName">O que você fez?</label>
        <div class="field-wrap"><input id="fName" class="field field--display" data-in="nome-da-atividade" value="${folha.atividade}" placeholder="Corrida no parque" autocomplete="off" maxlength="60">${CANETA}</div></div>
      <div class="tags">${ATIVIDADES.map(opcao)}</div>
      <div class="min-row"><span class="t-label">Quanto tempo</span>${contador({ acao: 'tempo-da-atividade', valor: `${folha.minutos} min`, passo: 5, menos: 'menos 5 minutos', mais: 'mais 5 minutos', id: 'fMin' })}</div>
      ${ehJiuJitsu(folha.atividade) ? fichaDoJiu(folha) : campoDeNota(folha)}
      <button class="btn btn--go btn--wide" data-a="anota-atividade">Anotar no calendário</button>
      <button class="link" data-a="fecha-folha">cancelar</button>`,
  });
}
