import assert from 'node:assert/strict';
import { test } from 'node:test';
import { exercicioDe, mudaFaixa, mudaNumero, mudaTecnica, nomeEmPartes, novoExercicio, passoDoNumero, treinoDe, treinoDeExemplo, trocaDeLugar, ultimoRegistro } from '../../app/nucleo/treinos.js';
import { caderno, exercicio, registro } from '../apoio/caderno.js';

test('acha o treino, o exercício e o último registro', () => {
  const meu = caderno({ logs: [registro({ id: 'a' }), registro({ id: 'b' }), registro({ id: 'c', eid: 'outro' })] });
  assert.equal(treinoDe(meu, 'peito').name, 'Peito');
  assert.equal(exercicioDe(meu, 'peito', 'supino').name, 'Supino');
  assert.equal(exercicioDe(meu, 'sumiu', 'supino'), undefined);
  assert.equal(ultimoRegistro(meu, 'supino').id, 'b');
});

test('exercício novo vem com os números da técnica', () => {
  assert.deepEqual(novoExercicio('x', 'Rosca'), { id: 'x', name: 'Rosca', tech: 'normal', blocks: 3, reps: 10, rest: 90, goal: 0 });
  assert.equal(novoExercicio('x', '', 'time').reps, 4);
});

test('o treino de exemplo tem cinco exercícios, cada um com o seu id', () => {
  let n = 0;
  const { example, exercises } = treinoDeExemplo(() => `id${++n}`);
  assert.equal(example, true);
  assert.equal(new Set(exercises.map(({ id }) => id)).size, 5);
});

test('trocar a técnica troca os números', () => {
  const rosca = exercicio('normal', { goal: 5, reps: 9 });
  mudaTecnica(rosca, 'restpause');
  assert.deepEqual([rosca.tech, rosca.blocks, rosca.reps, rosca.rest, rosca.goal], ['restpause', 3, 4, 15, 20]);
});

test('ligar a faixa põe o mínimo 4 reps abaixo, e desligar tira', () => {
  const rosca = exercicio();
  mudaFaixa(rosca, true);
  assert.deepEqual([rosca.goal, rosca.reps], [6, 10]);
  mudaFaixa(rosca, false);
  assert.equal(rosca.goal, 0);
  const curta = exercicio('normal', { reps: 1 });
  mudaFaixa(curta, true);
  assert.deepEqual([curta.goal, curta.reps], [1, 2]);
});

test('os números respeitam o limite, e letra não muda nada', () => {
  const rosca = exercicio();
  mudaNumero(rosca, 'blocks', 99);
  mudaNumero(rosca, 'rest', 0);
  mudaNumero(rosca, 'reps', NaN);
  assert.deepEqual([rosca.blocks, rosca.rest, rosca.reps], [12, 3, 10]);
});

test('na faixa, o mínimo fica sempre abaixo do máximo', () => {
  const rosca = exercicio('normal', { goal: 5, reps: 9 });
  mudaNumero(rosca, 'goal', 12);
  assert.deepEqual([rosca.goal, rosca.reps], [8, 9], 'o mínimo volta');
  mudaNumero(rosca, 'reps', 3);
  assert.deepEqual([rosca.goal, rosca.reps], [8, 9], 'o máximo volta');
});

test('subir e descer trocam com o vizinho, e nas pontas nada muda', () => {
  const treino = { exercises: [{ id: 'a' }, { id: 'b' }, { id: 'c' }] }, ordem = () => treino.exercises.map(({ id }) => id).join('');
  assert.deepEqual([trocaDeLugar(treino, 'b', -1), ordem()], [true, 'bac']);
  assert.deepEqual([trocaDeLugar(treino, 'b', -1), ordem()], [false, 'bac']);
  assert.deepEqual([trocaDeLugar(treino, 'a', 1), ordem()], [true, 'bca']);
  assert.deepEqual([trocaDeLugar(treino, 'a', 1), trocaDeLugar(treino, 'sumiu', 1), ordem()], [false, false, 'bca']);
});

test('o menos e o mais andam de 1 em 1, no descanso de 15 em 15 e no descanso curto de 5 em 5', () => {
  const passos = (atual, campo) => [-1, 1].map((sentido) => passoDoNumero(atual, campo, sentido));
  assert.deepEqual(passos(exercicio(), 'blocks'), [-1, 1]);
  assert.deepEqual(passos(exercicio(), 'rest'), [-15, 15]);
  assert.deepEqual(passos(exercicio('muscle'), 'rest'), [-5, 5]);
  assert.deepEqual(passos(exercicio('normal', { rest: 30 }), 'rest'), [-5, 15]);
  assert.deepEqual([passos(exercicio('time'), 'goal'), passos(exercicio('restpause'), 'goal')], [[-5, 5], [-1, 1]]);
});

test('o nome se divide em título e rótulo só quando começa com "Treino X ·"', () => {
  const partes = (name) => Object.values(nomeEmPartes({ name }));
  assert.deepEqual(partes('Treino C · Pernas'), ['Pernas', 'Treino C']);
  assert.deepEqual(partes('treino 2 - Peito e ombro'), ['Peito e ombro', 'treino 2']);
  assert.deepEqual(partes('Treino A'), ['Treino A', '']);
  assert.deepEqual(partes('Costas - pesado'), ['Costas - pesado', '']);
  assert.deepEqual(partes('  '), ['Treino sem nome', '']);
});
