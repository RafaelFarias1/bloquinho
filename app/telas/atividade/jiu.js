// A folha do jiu-jitsu, com ficha própria: kimono, rolas, golpes e o que aprendeu.
import { GOLPES } from '../../nucleo/atividades.js';
import { chaveDoDia, hojeOuODia } from '../../nucleo/datas.js';
import { botaoLiso } from '../../pecas/botoes.js';
import { contador } from '../../pecas/contador.js';
import { folhaDoKilo } from '../../pecas/folha-do-kilo.js';
import { html } from '../../pecas/html.js';
import { GINGA_ESPIANDO } from '../../pecas/kilo/ginga.js';
import { opcao } from '../../pecas/opcao.js';
import { anotar, tempo } from './tempo.js';

/** Os outros aparecem em "Ver todos". O golpe marcado aparece sempre. */
const GOLPES_DE_SEMPRE = ['Armlock', 'Triângulo', 'Mata-leão', 'Kimura', 'Raspagem', 'Queda', 'Guilhotina'];

const comValor = (valor) => html` data-v="${valor}"`;

const golpes = (folha) => {
  const aVista = folha.todosOsGolpes ? GOLPES : [...GOLPES_DE_SEMPRE, ...folha.golpes.filter((golpe) => !GOLPES_DE_SEMPRE.includes(golpe))];
  return html`<h3 id="encaixei" class="encaixei">Encaixei</h3>
    <div class="marcaveis" role="group" aria-labelledby="encaixei">${aVista.map((golpe) => opcao('golpe', golpe, folha.golpes.includes(golpe), { dados: comValor(golpe) }))}${folha.todosOsGolpes ? '' : botaoLiso('todos-os-golpes', 'Ver todos', { classe: ' liso--opcao' })}</div>
    <input id="fGolpe" class="campo" data-in="outros-golpes" value="${folha.outrosGolpes}" placeholder="Outro golpe, separa por vírgula" autocomplete="off" maxlength="120" aria-label="Outro golpe">`;
};

const ficha = (folha) => html`<div class="marcaveis" role="radiogroup" aria-label="Kimono">
      ${opcao('kimono', 'De kimono', folha.kimono, { dados: comValor(1), uma: true })}
      ${opcao('kimono', 'Sem kimono', !folha.kimono, { dados: comValor(0), uma: true })}
    </div>
    ${tempo(folha)}
    ${contador({ nome: 'Rolas', acao: 'rolas', valor: html`<output>${folha.rolas}</output>`, menos: 'Tirar um rola', mais: 'Pôr um rola' })}
    ${golpes(folha)}
    <textarea id="fLearn" class="campo campo--alto" data-in="nota-da-atividade" rows="3" maxlength="600" placeholder="O que aprendi hoje" aria-label="O que aprendi hoje">${folha.nota}</textarea>
    ${anotar(folha)}
    ${botaoLiso('troca-de-atividade', 'Trocar a atividade')}`;

export const desenhaJiu = ({ folha, agora }) => folhaDoKilo({
  titulo: html`<span class="linha"><span>${folha.atividade.trim()}</span><b class="dia-da-ficha">${hojeOuODia(folha.dia, chaveDoDia(agora))}</b></span>`,
  fecha: 'fecha-folha', kilo: GINGA_ESPIANDO, cheia: true, volta: true, conteudo: ficha(folha),
});
