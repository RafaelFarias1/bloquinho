// Passo 1 da ficha: a demonstração inteira, do treino à Conta. Os textos e números são os que o app mostrava antes da arrumação.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { abreApp } from '../apoio/pagina.js';

let pagina;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const guardado = () => JSON.parse(pagina.aparelho.getItem('bloquinho:u:demo'));

before(async () => { pagina = await abreApp({ busca: '?demo' }); });

test('a capa mostra a semana, os treinos e a cola das técnicas', () => {
  mostra('Bloquinho caderno de treino Nome demo', '18 a 24 de out', '5 dias de treino nesta semana.');
  mostra('nº 1 Treino A · Peito e ombro', 'Séries normais + Muscle Round + Rest-pause + Tempo (cardio) · último: 21/10 +24%', 'Cola das técnicas', 'folha 1 de 3');
});

test('o treino B vai do começo ao fim', async () => {
  await pagina.toca('abre-treino', { w: 'wB' });
  mostra('treino nº 2 de 3', 'Treino fechado!', 'Começar treino de novo', 'Volume é carga × reps somadas.');
  await pagina.toca('comeca-treino');
  mostra('Treino B · Costas, exercício 1 de 4', 'Plano de hoje', 'Começar a 1ª série', '3 séries × 10 reps · 1 min 30 s de descanso');
  await pagina.escreve('carga', '60');
  await pagina.toca('comeca-serie');
  mostra('série 1 /3', '10 reps · 60 kg', 'Terminei a série');
  await pagina.passa(500);
  await pagina.toca('terminou');
  mostra('descansa… próxima: série 2', 'Quantas reps saíram na série 1?', 'Carga da 2ª série');
  await pagina.toca('muda-carga', { d: '2.5' });
  await pagina.passa(90e3);
  mostra('série 2 /3', '10 reps · 62,5 kg');
  await pagina.toca('terminou');
  mostra('série 2 /3');
  await pagina.passa(500);
  await pagina.toca('terminou');
  await pagina.toca('ja-vou');
  await pagina.passa(500);
  await pagina.toca('terminou');
  mostra('Fim do exercício! 30 reps', 'Sobe a carga Fechou 3 × 10. Próximo treino: 63 kg.', 'Anotar no caderno');
  await pagina.toca('anota-exercicio');
  assert.equal(pagina.aviso, 'Anotado. −8,6% vs. 22/10, bola pra frente.');
  mostra('começou hoje às 19:30 · 1 de 4 feitos', 'Próximo: Remada curvada', 'encerrar o treino por aqui');
  const { loads, reps, day, verdict, next } = guardado().logs.at(-1);
  assert.deepEqual({ loads, reps, day, verdict, next }, { loads: [60, 62.5, 62.5], reps: [10, 10, 10], day: '2026-10-24', verdict: 'up', next: 63 });
});

test('falhar no meio de um bloco vai direto para a conferência', async () => {
  await pagina.toca('faz-exercicio', {}, 0);
  await pagina.toca('comeca-serie');
  await pagina.toca('falhei');
  mostra('Quantas reps saíram no bloco 1?');
  await pagina.toca('falhei-com', { v: 2 });
  mostra('Fim da série! 2 reps', 'Baixa a carga Falhou já no 1º bloco.');
  await pagina.toca('anota-exercicio');
});

test('só anotar fecha o treino, e o app pergunta o motivo da queda', async () => {
  for (let i = 0; i < 2; i++) {
    await pagina.toca('faz-exercicio', {}, 0);
    await pagina.toca('so-anotar');
    await pagina.toca('anota-exercicio');
  }
  assert.equal(pagina.aviso, 'Treino fechado! Tudo anotado.');
  await pagina.passa(1300);
  mostra('O que rolou hoje? Ficou', 'abaixo do treino de 22/10. Acontece.');
  await pagina.toca('marca-motivo', { k: 'sono' });
  await pagina.escreve('nota-do-motivo', 'dormi <4 horas');
  await pagina.toca('anota-motivo');
  mostra('Hoje vs. 22/10', 'motivo dormi mal · “dormi <4 horas” mudar');
  assert.ok(pagina.html.includes('dormi &lt;4 horas'));
});

test('o calendário mostra o dia de hoje e anota jiu-jitsu', async () => {
  await pagina.toca('volta-ao-caderno');
  await pagina.toca('aba', { v: 'calendario' });
  mostra('dias de treino em outubro.', 'Sábado, 24 de outubro', '4 de 4 exercícios', 'Puxada frontal 60–62,5 kg · 10·10·10 reps');
  await pagina.toca('nova-atividade');
  await pagina.toca('escolhe-atividade', { v: 'Jiu-jitsu' });
  mostra('Golpes que encaixei', '90 min');
  await pagina.toca('rolas', { d: 1 });
  await pagina.toca('golpe', { v: 'Queda' });
  await pagina.toca('anota-atividade');
  mostra('Jiu-jitsu 90 min de kimono Rolas', 'Encaixei Queda');
  await pagina.toca('muda-mes', { d: -1 });
  mostra('setembro de 2026');
});

test('o histórico mostra o registro novo e apaga só no segundo toque', async () => {
  await pagina.toca('aba', { v: 'caderno' });
  await pagina.toca('abre-treino', { w: 'wB' });
  await pagina.toca('historico', {}, 0);
  mostra('Séries normais · 7 registros', '24/10 60–62,5 10·10·10 = 30');
  await pagina.toca('apaga-registro', {}, 0);
  assert.equal(guardado().logs.filter(({ eid }) => eid === 'e6').length, 7);
  await pagina.toca('apaga-registro', {}, 0);
  mostra('Séries normais · 6 registros');
  assert.equal(pagina.aviso, 'Registro apagado.');
});

test('a edição muda nome, técnica e números, e cria treino', async () => {
  await pagina.toca('abre-treino', { w: 'wB' });
  await pagina.toca('edita-treino');
  await pagina.escreve('nome-do-treino', 'Costas e bíceps');
  await pagina.toca('tecnica', { t: 'time' }, 0);
  await pagina.escreve('numero-do-exercicio', '999', 0);
  await pagina.toca('edicao-pronta');
  mostra('Costas e bíceps', 'Puxada frontal Tempo (cardio)');
  assert.equal(guardado().workouts[1].exercises[0].goal, 300);
  await pagina.toca('volta-ao-caderno');
  await pagina.toca('novo-treino');
  await pagina.toca('edicao-pronta');
  assert.equal(guardado().workouts.length, 3, 'treino sem nada escrito não fica');
});

test('a Conta troca o tema e os avisos', async () => {
  await pagina.toca('aba', { v: 'conta' });
  mostra('demo@bloquinho.app', 'Tudo salvo na sua conta.', 'Automático segue o celular');
  await pagina.toca('tema', { v: 'dark' });
  await pagina.toca('liga-aviso', { k: 'sound' });
  assert.deepEqual([guardado().settings.theme, guardado().settings.sound, pagina.aparelho.getItem('bloquinho:theme')], ['dark', true, 'dark']);
});
