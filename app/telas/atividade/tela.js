// A folha para anotar ou corrigir outra atividade num dia: corrida, futebol, jiu-jitsu.
import { ATIVIDADES, GOLPES, ehJiuJitsu } from '../../nucleo/atividades.js';
import { chaveDoDia, dataDaChave, diaDaSemana, porExtenso } from '../../nucleo/datas.js';
import { numero } from '../../nucleo/numeros.js';
import { maiuscula } from '../../nucleo/palavras.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { contador } from '../../pecas/contador.js';
import { folhaDoKilo } from '../../pecas/folha-do-kilo.js';
import { html } from '../../pecas/html.js';
import { APONTA_ESPIANDO } from '../../pecas/kilo/aponta.js';
import { GINGA_ESPIANDO } from '../../pecas/kilo/ginga.js';
import { opcao } from '../../pecas/opcao.js';

/** Os outros aparecem em "Ver todos". O golpe marcado aparece sempre. */
const GOLPES_DE_SEMPRE = ['Armlock', 'Triângulo', 'Mata-leão', 'Kimura', 'Raspagem', 'Queda', 'Guilhotina'];

const comValor = (valor) => html` data-v="${valor}"`;

const tempo = ({ minutos }) => contador({
  nome: 'Tempo', acao: 'tempo-da-atividade', valor: html`<output>${minutos == null ? '—' : `${numero(minutos)} min`}</output>`, menos: 'Tirar 5 minutos', mais: 'Pôr 5 minutos',
});

const anotar = ({ sid }) => botaoGrande('anota-atividade', sid ? 'Salvar' : 'Anotar');

const golpes = (folha) => {
  const aVista = folha.todosOsGolpes ? GOLPES : [...GOLPES_DE_SEMPRE, ...folha.golpes.filter((golpe) => !GOLPES_DE_SEMPRE.includes(golpe))];
  return html`<h3 id="encaixei" class="encaixei">Encaixei</h3>
    <div class="marcaveis" role="group" aria-labelledby="encaixei">${aVista.map((golpe) => opcao('golpe', golpe, folha.golpes.includes(golpe), { dados: comValor(golpe) }))}${folha.todosOsGolpes ? '' : botaoLiso('todos-os-golpes', 'Ver todos', { classe: ' liso--opcao' })}</div>
    <input id="fGolpe" class="campo" data-in="outros-golpes" value="${folha.outrosGolpes}" placeholder="Outro golpe, separa por vírgula" autocomplete="off" maxlength="120" aria-label="Outro golpe">`;
};

/** Jiu-jitsu tem ficha própria: kimono, rolas, golpes e o que aprendeu. */
const fichaDoJiu = (folha) => html`<div class="marcaveis" role="radiogroup" aria-label="Kimono">
      ${opcao('kimono', 'De kimono', folha.kimono, { dados: comValor(1), uma: true })}
      ${opcao('kimono', 'Sem kimono', !folha.kimono, { dados: comValor(0), uma: true })}
    </div>
    ${tempo(folha)}
    ${contador({ nome: 'Rolas', acao: 'rolas', valor: html`<output>${folha.rolas}</output>`, menos: 'Tirar um rola', mais: 'Pôr um rola' })}
    ${golpes(folha)}
    <textarea id="fLearn" class="campo campo--alto" data-in="nota-da-atividade" rows="3" maxlength="600" placeholder="O que aprendi hoje" aria-label="O que aprendi hoje">${folha.nota}</textarea>
    ${anotar(folha)}
    ${botaoLiso('troca-de-atividade', 'Trocar a atividade')}`;

const outraAtividade = (folha, ehHoje) => html`${ehHoje ? '' : html`<p>${maiuscula(porExtenso(dataDaChave(folha.dia)))}</p>`}
    <div class="marcaveis" role="group" aria-label="Atividades">${ATIVIDADES.map((nome) => opcao('escolhe-atividade', nome, folha.atividade === nome, { dados: comValor(nome) }))}</div>
    <input id="fName" class="campo" data-in="nome-da-atividade" value="${folha.atividade}" placeholder="Corrida no parque" autocomplete="off" maxlength="60" aria-label="O que você fez">
    ${tempo(folha)}
    <input id="fNote" class="campo" data-in="nota-da-atividade" value="${folha.nota}" placeholder="Nota, se quiser" autocomplete="off" maxlength="600" aria-label="Nota">
    ${anotar(folha)}`;

export function desenha({ folha, agora }) {
  const ehHoje = folha.dia === chaveDoDia(agora), comum = { fecha: 'fecha-folha', cheia: true, volta: true };
  if (ehJiuJitsu(folha.atividade) && !folha.trocando) {
    const quando = ehHoje ? 'Hoje' : maiuscula(diaDaSemana(dataDaChave(folha.dia)));
    return folhaDoKilo({ ...comum, titulo: html`<span class="linha"><span>${folha.atividade.trim()}</span><b class="dia-da-ficha">${quando}</b></span>`, kilo: GINGA_ESPIANDO, conteudo: fichaDoJiu(folha) });
  }
  return folhaDoKilo({ ...comum, titulo: ehHoje ? 'O que você fez hoje?' : 'O que você fez?', kilo: APONTA_ESPIANDO, conteudo: outraAtividade(folha, ehHoje) });
}
