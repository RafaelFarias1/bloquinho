// O que fica embaixo da hora de deitar em cada caso, e as cores e os tamanhos das telas do sono.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { desenha } from '../../app/telas/hoje/tela.js';
import { desenha as desenhaSono } from '../../app/telas/sono/tela.js';
import { caderno, registro, rodada } from '../apoio/caderno.js';
import { contraste } from '../apoio/contraste.js';
import { estilo } from '../apoio/medidas.js';

const as = (hora, minuto = 0) => new Date(2026, 9, 24, hora, minuto).getTime(), NOITE = as(23, 15);
const texto = (html) => String(html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const hoje = (mudancas, agora = NOITE) => texto(desenha({ caderno: { ...caderno(), ...mudancas }, chegada: 'pronta', agora }));
const treinou = (mudancas = {}) => ({ sessions: [rodada({ startedAt: as(18), closedAt: as(19), ...mudancas })], logs: [registro({ ts: as(18, 30) })] });

test('com o treino feito, o resultado fica a um toque. Sem ele, o treino fica logo abaixo da fileira', () => {
  assert.match(hoje(treinou()), /Tô com um sono… Hora de deitar .* Mais Fiz algo Peito .*Ver o resultado/);
  assert.match(hoje({ logs: [registro()], sessions: [rodada({ closedAt: rodada().startedAt })] }), /Tô com um sono… Hora de deitar .* Mais Fiz algo O treino de hoje é Peito/);
});

test('quem ainda não montou treino vê "Montar meu treino" logo abaixo', () => {
  const exemplo = { ...caderno().workouts[0], example: true };
  assert.match(hoje({ workouts: [] }), /Hora de deitar .* Mais Fiz algo Montar meu treino $/);
  assert.match(hoje({ workouts: [exemplo] }), /Hora de deitar .* Mais Fiz algo Montar meu treino Ver o treino de exemplo $/);
  assert.match(hoje({ workouts: [] }, as(15)), /Oi! Eu sou o Kilo\./);
});

test('com o treino em andamento, a tela continua a do treino', () => {
  assert.match(hoje(treinou({ closedAt: null })), /Seu treino tá aberto/);
});

test('o "Dia completo" cita só o que está ligado', () => {
  const comidas = { '2026-10-24': Object.fromEntries(['cafe', 'almoco', 'lanche', 'janta'].map((id) => [id, { quando: 1, como: 'nada', prato: [] }])) };
  const desligado = { valor: false, quando: 1 }, cheio = { ...treinou(), comidas, cuidados: { '2026-10-24': { agua: { a: 8 } } }, sonos: { s: { dia: '2026-10-24', deitou: as(0), acordou: as(7), meta: 420, quando: 1, como: null, respondeu: 0 } } };
  assert.match(hoje(cheio, as(20)), /Dia completo Treino, água, comida e sono\./);
  assert.match(hoje({ ...cheio, comidas: {} }, as(20)), /Feito! Agora descansa\./);
  assert.match(hoje({ ...cheio, comidas: {}, settings: { comidaLigada: desligado } }, as(20)), /Dia completo Treino, água e sono\./);
  assert.match(hoje({ ...cheio, cuidados: {}, settings: { aguaLigada: desligado } }, as(20)), /Dia completo Treino, comida e sono\./);
  assert.match(hoje({ ...cheio, sonos: {} }, as(20)), /Feito! Agora descansa\./);
  assert.match(hoje({ ...cheio, sonos: {}, settings: { sonoLigado: desligado, comidaLigada: desligado } }, as(20)), /Dia completo Treino e água\./);
});

test('o que a pessoa vê na lista passa protegido', () => {
  const sonos = { '"><b>': { dia: '2026-10-24', deitou: as(1), acordou: as(2), meta: 420, quando: 1, como: '<i>', respondeu: 1 } };
  assert.doesNotMatch(String(desenhaSono({ caderno: { ...caderno(), sonos }, tela: { plano: { hora: 420, meta: 420 } }, agora: as(20) })), /"><b>|<i>/);
});

const CORES = readFileSync(new URL('../../app/estilo/cores.css', import.meta.url), 'utf8');
const cor = (bloco, nome) => bloco.match(new RegExp(`--${nome}:(#[0-9a-f]{6})`))[1];

test('a tela Dormindo é escura e fácil de ler nos quatro temas, e no Floresta tem a cor do desenho', () => {
  const temas = ['light', 'dark', 'noite', 'ceu'].map((valor) => CORES.slice(CORES.indexOf(`\n[data-theme="${valor}"]{`)).match(/\{[^}]*\}/)[0]);
  for (const tema of temas) {
    assert.ok(contraste(cor(tema, 'dormir'), '#000000') < 2, 'o fundo é escuro');
    for (const fundo of ['dormir', 'cartao-de-dormir']) assert.ok(contraste(cor(tema, 'no-dormir'), cor(tema, fundo)) >= 7);
  }
  assert.equal(cor(temas[1], 'dormir'), '#091d1a');
  assert.ok(contraste(cor(CORES, 'kilo-tinta'), cor(CORES, 'sono')) >= 4.5, 'o ícone em cima do lilás');
});

test('nenhum botão das telas do sono é menor que 44 px', () => {
  for (const [arquivo, seletor, medida] of [['telas/sono/tela.css', '.sono-anotado', 'min-height'], ['telas/sono/tela.css', '.hora-de-acordar .redondo', 'height'], ['pecas/respostas.css', '.respostas button', 'height']]) {
    assert.ok(parseFloat(estilo(arquivo, seletor, medida)) >= 44, seletor);
  }
});
