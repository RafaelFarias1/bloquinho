// O que a pessoa vê quando o app está aberto em outra aba: a tela não some da frente dela, e as novidades aparecem na hora certa.
import assert from 'node:assert/strict';
import { before, beforeEach, test } from 'node:test';
import { exercicio } from '../apoio/caderno.js';
import { abreAba } from '../apoio/abas.js';
import { abreApp } from '../apoio/pagina.js';
import { criaBanco, criaSupabaseFalso } from '../apoio/supabase-falso.js';

const EMAIL = 'ana@teste.app', CADERNO = 'bloquinho:u:pessoa-1', banco = criaBanco();
let pagina, outra;

const guardados = () => JSON.parse(pagina.aparelho.getItem(CADERNO)).workouts.map(({ name }) => name);
const cria = (id, name) => {
  outra.volta();
  outra.caderno.workouts.push({ id, name, exercises: [exercicio('normal', { id: `ex-${id}`, name: `Exercício de ${name}` })] });
  outra.mudaAjustes({});
};
const voltaParaAAba = async () => {
  pagina.avisa('visibilitychange');
  await pagina.passa(1);
};

before(async () => {
  const { id } = banco.criaConta(EMAIL, 'segredo');
  pagina = await abreApp({
    supabase: criaSupabaseFalso(banco), guardado: {
      'bloquinho:auth': JSON.stringify({ user: { id, email: EMAIL } }), 'bloquinho:install-seen': '1',
      [CADERNO]: JSON.stringify({ workouts: [{ id: 'pernas', name: 'Pernas', exercises: [exercicio()] }], logs: [], sessions: [], settings: { seeded: true } }),
    },
  });
  outra = await abreAba({ id, email: EMAIL });
});

beforeEach(async () => { await pagina.passa(1000); });

test('ao voltar para a aba, aparece o que foi feito na outra', async () => {
  cria('peito', 'Peito');
  await pagina.passa(1000);
  assert.doesNotMatch(pagina.texto, /Peito/, 'a aba parada não muda sozinha');
  await voltaParaAAba();
  assert.match(pagina.texto, /Peito/);
});

test('ao guardar algo, também', async () => {
  cria('costas', 'Costas');
  await pagina.toca('aba', { v: 'cuidados' });
  await pagina.toca('abre-conta');
  await pagina.toca('abre-temas');
  await pagina.toca('prova-tema', { v: 'dark' });
  await pagina.toca('usa-tema');
  await pagina.toca('aba', { v: 'cuidados' });
  await pagina.toca('aba', { v: 'hoje' });
  assert.match(pagina.texto, /Costas/);
  assert.deepEqual(guardados(), ['Pernas', 'Peito', 'Costas']);
});

test('quem está escrevendo não é atropelado, e vê quando sai do campo', async () => {
  document.activeElement = { matches: () => true };
  cria('ombro', 'Ombro');
  await voltaParaAAba();
  assert.doesNotMatch(pagina.texto, /Ombro/);
  document.activeElement = null;
  pagina.avisa('focusout');
  await pagina.passa(1);
  assert.match(pagina.texto, /Ombro/);
});

test('o treino aberto na tela e apagado na outra aba fica apagado se ninguém mexe nele', async () => {
  await pagina.toca('abre-treino', { w: 'costas' });
  outra.apagaTreino('costas');
  await pagina.passa(120e3);
  await voltaParaAAba();
  assert.match(pagina.texto, /Costas/, 'a tela não some da frente da pessoa');
  await pagina.toca('volta-para-hoje');
  assert.doesNotMatch(pagina.texto, /Costas/);
  assert.deepEqual(guardados(), ['Pernas', 'Peito', 'Ombro']);
});

test('se a pessoa muda algo nele, ele volta inteiro no aparelho e na conta', async () => {
  await pagina.toca('abre-treino', { w: 'peito' });
  await pagina.toca('edita-treino');
  outra.apagaTreino('peito');
  await outra.troca.sobe();
  assert.equal(banco.linhas('workouts', EMAIL).some(({ id }) => id === 'peito'), false);
  await pagina.passa(120e3);
  await voltaParaAAba();
  await pagina.escreve('nome-do-treino', 'Peito novo');
  await pagina.toca('edicao-pronta');
  await pagina.passa(1000);
  assert.match(pagina.texto, /Peito novo .*Exercício de Peito/);
  assert.ok(guardados().includes('Peito novo'));
  assert.ok(banco.linhas('exercises', EMAIL).some(({ workout_id: treino }) => treino === 'peito'));
  await pagina.toca('volta-para-hoje');
});

test('a série no meio não se perde quando a outra aba apaga o treino: a novidade espera ela acabar', async () => {
  outra.volta();
  await pagina.toca('abre-treino', { w: 'ombro' });
  await pagina.toca('faz-exercicio');
  await pagina.tocaComCalma('comeca-serie');
  outra.volta();
  outra.apagaTreino('ombro');
  cria('bracos', 'Braços');
  await outra.troca.sobe();
  await pagina.toca('abre-mais');
  await pagina.toca('som');
  await pagina.toca('fecha-pergunta');
  await pagina.passa(120e3);
  await voltaParaAAba();
  await pagina.passa(1000);
  assert.ok(pagina.tem('sai-da-serie'), 'continua na série');
  await pagina.toca('terminou');
  await pagina.passa(90e3);
  await pagina.toca('abre-mais');
  await pagina.toca('encerra-serie');
  await pagina.tocaComCalma('anota-exercicio');
  assert.match(pagina.texto, /Treino feito!/, 'fazer o treino traz ele de volta');
  await pagina.tocaComCalma('fecha-resultado');
  assert.match(pagina.texto, /Ombro/);
  assert.match(pagina.texto, /Braços/);
  await pagina.passa(1000);
  assert.ok(banco.linhas('workouts', EMAIL).some(({ id }) => id === 'ombro'));
  assert.equal(banco.linhas('exercise_logs', EMAIL).length, 1);
});

/** O botão de sair, para ler o que ele passa a dizer. */
function botaoDeSair() {
  const botao = { textContent: '', dataset: {}, classList: { add() {} }, getAttribute: () => 'sai-da-conta' };
  return Object.assign(botao, { closest: () => botao });
}

test('ao sair, avisa do treino que a outra aba criou sem internet', async () => {
  await pagina.toca('aba', { v: 'cuidados' });
  await pagina.toca('abre-conta');
  banco.semInternet = true;
  cria('abdomen', 'Abdômen');
  const target = botaoDeSair();
  pagina.avisa('click', { target });
  assert.equal(target.textContent, 'Tem coisa sem subir. Sair mesmo?');
  await pagina.passa(4000);
  assert.ok(guardados().includes('Abdômen'), 'sem confirmar, o treino fica');
});

test('confirmada a saída, sobe o que as duas abas têm e limpa o aparelho', async () => {
  banco.semInternet = false;
  cria('gluteo', 'Glúteo');
  outra.fecha();
  await pagina.toca('sai-da-conta');
  await pagina.toca('sai-da-conta');
  assert.equal(pagina.aviso, 'Você saiu da conta.');
  const nomes = banco.linhas('workouts', EMAIL).map(({ name }) => name);
  assert.ok(nomes.includes('Abdômen') && nomes.includes('Glúteo'));
  assert.equal(pagina.aparelho.getItem(CADERNO), null);
});
