// Cada tela desenhada só com o estado, sem navegador: o que os outros testes não tocam.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { registraRespostas } from '../../app/casca/registro.js';
import { celularCompleto, confereEntrada, mascaraDoCelular } from '../../app/telas/entrar/campos.js';
import { desenha as desenhaEntrar } from '../../app/telas/entrar/tela.js';
import { desenha as desenhaHoje } from '../../app/telas/hoje/tela.js';
import { desenha as desenhaInstalar } from '../../app/telas/instalar/tela.js';
import { desenha as desenhaSerie } from '../../app/telas/serie/tela.js';
import { desenha as desenhaTreino } from '../../app/telas/treino/tela.js';
import { caderno, exercicio, registro } from '../apoio/caderno.js';

const agora = new Date(2026, 9, 24, 19, 30).getTime();
const texto = (pagina) => String(pagina).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

test('quem apagou todos os treinos continua na tela Hoje, com o convite para montar outro', () => {
  const pagina = texto(desenhaHoje({ caderno: caderno({ workouts: [], logs: [registro()] }), chegada: 'pronta', agora }));
  assert.match(pagina, /Kilo Escolher meta 0 Bora montar um treino\? Montar meu treino .*D S T Q Q S S/);
});

test('enquanto os treinos da conta não chegam, o Kilo avisa em vez de dar oi', () => {
  const pagina = (chegada) => texto(desenhaHoje({ caderno: caderno({ workouts: [], logs: [] }), chegada, agora }));
  assert.match(pagina('buscando'), /Buscando seus treinos…/);
  assert.match(pagina('sem-internet'), /Sem internet\. Seus treinos aparecem quando conectar\./);
  assert.match(pagina('pronta'), /Oi! Eu sou o Kilo\./);
});

test('nome com código aparece como letra', () => {
  const treino = { id: 'x', name: '<script>alert(1)</script>', exercises: [exercicio('normal', { name: '<b>oi</b>' })] };
  const pagina = String(desenhaTreino({ caderno: caderno({ workouts: [treino] }), tela: { wid: 'x' } }));
  assert.ok(pagina.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.doesNotMatch(pagina, /<script|<b>oi/);
});

test('desenhar não muda o que está guardado', () => {
  const meu = caderno({ logs: [registro()] }), antes = JSON.stringify(meu);
  desenhaHoje({ caderno: meu, chegada: 'pronta', agora });
  desenhaTreino({ caderno: meu, tela: { wid: 'peito' } });
  assert.equal(JSON.stringify(meu), antes);
});

test('o cronômetro do cardio mostra o tempo e a meta', () => {
  const meu = caderno({ workouts: [{ id: 'peito', name: 'Peito', exercises: [exercicio('time')] }] });
  const serie = { wid: 'peito', eid: 'supino', phase: 'work', phaseAt: agora - 65e3, reps: [] };
  assert.match(texto(desenhaSerie({ caderno: meu, serie, agora })), /1:05 A meta é 20 min\. Terminei!/);
});

test('o último bloco do Muscle Round pede o máximo, sem o botão de falhar', () => {
  const meu = caderno({ workouts: [{ id: 'peito', name: 'Peito', exercises: [exercicio('muscle')] }] });
  const serie = { wid: 'peito', eid: 'supino', phase: 'work', phaseAt: agora, load: 40, reps: [4, 4, 4, 4, 4] };
  const pagina = texto(desenhaSerie({ caderno: meu, serie, agora }));
  assert.match(pagina, /40 kg máx reps Bloco 6 de 6/);
  assert.doesNotMatch(pagina, /Falhei antes/);
  assert.match(texto(desenhaSerie({ caderno: meu, serie: { ...serie, reps: [4], ask: { nome: 'falha' } }, agora })), /Quantas reps saíram\? 0 1 2 3 Voltar/);
});

test('cada modo de entrar tem os seus campos', () => {
  const campos = (modo) => [...String(desenhaEntrar({ entrada: { modo, email: '', celular: '', senha: '', erro: '', recado: 'Olha o e-mail' } })).matchAll(/data-in="(\w+)"/g)].map(([, campo]) => campo);
  assert.deepEqual(['entrar', 'criar', 'esqueci', 'senha-nova', 'enviado'].map(campos), [['email', 'senha'], ['email', 'celular', 'senha'], ['email'], ['senha'], []]);
});

test('celular com DDD, com zero na frente e de outro país', () => {
  assert.deepEqual(['(11) 98765-4321', '011987654321', '1132654321', '+351 912 345 678', '98765-4321', '+0123456789'].map(celularCompleto), ['+5511987654321', '+5511987654321', '+551132654321', '+351912345678', null, null]);
  assert.deepEqual(['1', '1198', '1132654321', '11987654321', '+35191'].map(mascaraDoCelular), ['(1', '(11) 98', '(11) 3265-4321', '(11) 98765-4321', '+35191']);
});

test('a senha nova precisa de 6 letras, e a de entrar não', () => {
  assert.equal(confereEntrada({ modo: 'entrar', email: 'a@b.co', senha: '1' }), null);
  assert.equal(confereEntrada({ modo: 'senha-nova', email: '', senha: '12345' }).campo, 'aPass');
  assert.equal(confereEntrada({ modo: 'esqueci', email: 'sem-arroba', senha: '' }).recado, 'Confere o e-mail.');
});

test('o passo a passo de instalar muda com o aparelho', () => {
  const passos = (aparelho, temConvite = false) => texto(desenhaInstalar({ aparelho, temConvite, endereco: 'app.teste' }));
  assert.match(passos('iphone'), /Adicionar à Tela de Início/);
  assert.match(passos('android'), /Toca no menu ⋮ do Chrome/);
  assert.match(passos('android', true), /Instalar o Kilo/);
  assert.match(passos('outro'), /app\.teste/);
});

test('dois toques com o mesmo nome em telas diferentes não passam', () => {
  registraRespostas({ aoTocar: { repetido() {} } });
  assert.throws(() => registraRespostas({ aoTocar: { repetido() {} } }), /Duas telas respondem a repetido/);
});
