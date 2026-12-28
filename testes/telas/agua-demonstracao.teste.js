// Os passos 1, 2 e 3 de "Como testar". Cada demonstração abre no ponto certo a qualquer hora, então o app abre à noite.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { abreApp } from '../apoio/pagina.js';

let pagina;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const treinos = () => JSON.parse(pagina.aparelho.getItem('bloquinho:u:demo-agua-manha')).sessions.length;
const parte = () => pagina.html.match(/--parte:([\d.]+)/)[1];
const parado = (acao, dados = '') => new RegExp(`data-a="${acao}"${dados} disabled`).test(pagina.html);

before(async () => { pagina = await abreApp({ busca: '?demo=agua-manha' }); });

test('passo 1: a manhã mostra o primeiro copo, e o treino do dia fica logo abaixo da fileira', () => {
  mostra('Bom dia! Primeiro, a água. Primeiro copo Acordar dá sede. Bebi! Água 0 de 8 Mais Fiz algo O treino de hoje é Peito e ombro');
  assert.match(pagina.html, /kilo--bebe/);
});

test('passo 1: "Bebi!" anota um copo e mostra o treino na hora, com os dias, os outros treinos e os dois botões embaixo', async () => {
  const antes = treinos();
  await pagina.toca('primeiro-copo');
  mostra('Hoje é dia de peito e ombro. Bora? Peito e ombro Treino A, 5 exercícios Bora! Água 1 de 8 Mais Fiz algo D S T Q Q S S Costas Pernas Novo treino Entender as técnicas');
  await pagina.toca('comeca-treino');
  mostra('Bora! Água 1 de 8');
  assert.equal(treinos(), antes, 'o segundo toque sem querer não começa o treino');
});

test('"Mais" abre a tela de outras atividades', async () => {
  await pagina.passa(500);
  await pagina.toca('nova-atividade');
  mostra('O que você fez hoje?');
  await pagina.toca('escolhe-atividade', { v: 'Jiu-jitsu' });
  await pagina.toca('anota-atividade');
  mostra('Hoje é dia de peito e ombro. Bora?');
});

test('passo 2: um copo soma um, a garrafa soma dois, tirar tira um, e a água acompanha', async () => {
  await pagina.toca('abre-agua');
  mostra('Hoje Água de hoje Ontem');
  await pagina.toca('bebeu', { n: 1 });
  await pagina.toca('bebeu', { n: 2 });
  mostra('Tá subindo! Falta pouco.', '4 de 8 copos Bebi um copo Garrafa, 2 copos Tirar 1');
  assert.deepEqual([parte(), /kilo--boia/.test(pagina.html)], ['0.500', true]);
  await pagina.toca('tira-copo');
  mostra('3 de 8 copos');
  assert.equal(parte(), '0.375');
});

test('às 19:30, com menos da metade da meta, o Kilo tem sede. Na metade ele volta a boiar', async () => {
  assert.match(pagina.html, /kilo--sede/);
  mostra('Tô seco! Me ajuda?');
  await pagina.toca('bebeu', { n: 1 });
  assert.match(pagina.html, /kilo--boia/);
});

test('passo 2: "de 8 copos" abre a folha, e a meta vai de 4 a 16', async () => {
  await pagina.toca('abre-meta-da-agua');
  mostra('Quantos copos por dia? 8 é só um ponto de partida. Cada copo tem 250 ml. Copos por dia 8 Pronto');
  for (let i = 0; i < 5; i++) await pagina.toca('anda-meta-da-agua', { d: -1 });
  mostra('Copos por dia 4', 'Meta batida! Tchibum!');
  assert.equal(parte(), '1.000', 'a água chegou ao alto');
  for (let i = 0; i < 14; i++) await pagina.toca('anda-meta-da-agua', { d: 1 });
  mostra('Copos por dia 16');
  for (let i = 0; i < 6; i++) await pagina.toca('anda-meta-da-agua', { d: -1 });
  await pagina.toca('fecha-folha');
  mostra('4 de 10 copos');
});

test('passo 2: ontem tem os copos e a meta de ontem, com os mesmos botões, e "Hoje" volta', async () => {
  await pagina.toca('agua-de-ontem');
  mostra('Hoje Água de ontem', '0 de 8 copos Bebi um copo Garrafa, 2 copos Tirar 1');
  assert.equal(pagina.tem('abre-meta-da-agua'), false, 'a meta de ontem não muda');
  assert.equal(pagina.tem('agua-de-ontem'), false, 'não vai para dias mais antigos');
  assert.doesNotMatch(pagina.html, /kilo--sede/);
  assert.ok(parado('tira-copo'));
  await pagina.toca('bebeu', { n: 2 });
  await pagina.toca('bebeu', { n: 1 });
  await pagina.toca('tira-copo');
  mostra('2 de 8 copos');
  await pagina.toca('abre-agua');
  mostra('Água de hoje', '4 de 10 copos');
  await pagina.toca('volta-para-hoje');
  mostra('Água 4 de 10');
});

test('em 24 os botões de somar param, e a garrafa com 23 soma só um', async () => {
  await pagina.toca('abre-agua');
  for (let i = 0; i < 9; i++) await pagina.toca('bebeu', { n: 2 });
  await pagina.toca('bebeu', { n: 1 });
  mostra('23 de 10 copos', 'Passou da meta. Tá ótimo!');
  assert.equal(parado('bebeu', ' data-n="2"'), false);
  await pagina.toca('bebeu', { n: 2 });
  mostra('24 de 10 copos', 'Passou da meta. Tá ótimo!');
  assert.deepEqual([parado('bebeu', ' data-n="1"'), parado('bebeu', ' data-n="2"'), parado('tira-copo')], [true, true, false]);
});

test('à meia-noite o dia vira: a água de hoje zera, e o copo tocado na tela de ontem antiga não vai para o dia errado', async () => {
  await pagina.toca('agua-de-ontem');
  await pagina.passa(5 * 3600e3);
  await pagina.toca('bebeu', { n: 1 });
  mostra('Água de hoje', '0 de 10 copos');
  await pagina.toca('agua-de-ontem');
  mostra('24 de 10 copos');
});

/** Abre outra demonstração num processo só dela, porque cada um abre o app uma vez. */
function noutroApp(busca, hora, toques) {
  const apoio = new URL('../apoio/pagina.js', import.meta.url).href;
  const codigo = `import { abreApp } from ${JSON.stringify(apoio)};
    const pagina = await abreApp({ busca: ${JSON.stringify(busca)}, agora: new Date(2026, 9, 24, ${hora}).getTime() }), vistos = [pagina.texto];
    for (const [acao, dados] of ${JSON.stringify(toques)}) { await pagina.toca(acao, dados); vistos.push(pagina.texto); }
    console.log(JSON.stringify(vistos)); process.exit(0);`;
  const { stdout, stderr } = spawnSync(process.execPath, ['--input-type=module', '-e', codigo], { cwd: fileURLToPath(new URL('../..', import.meta.url)), encoding: 'utf8' });
  assert.ok(stdout, stderr);
  return JSON.parse(stdout.trim().split('\n').at(-1));
}

test('as três abrem no mesmo ponto a qualquer hora, também logo depois da meia-noite', () => {
  for (const hora of ['0, 4', '9', '15', '23, 50']) {
    assert.match(noutroApp('?demo=agua-manha', hora, [])[0], /Primeiro copo .* Água 0 de 8/, hora);
    assert.match(noutroApp('?demo=agua-metade', hora, [])[0], /Hoje é dia de .* Bora! Água 4 de 8/, hora);
    assert.match(noutroApp('?demo=agua-quase', hora, [])[0], /Feito! Agora descansa\. .*Ver o resultado Água 7 de 8/, hora);
  }
});

test('passo 3: o copo que falta completa o dia, "Ver a semana" abre o calendário e o resultado está a um toque', () => {
  const [, , completo, calendario] = noutroApp('?demo=agua-quase', '19', [['abre-agua', {}], ['bebeu', { n: 1 }], ['volta-para-hoje', {}], ['calendario', {}]]).slice(1);
  assert.match(completo, /Fechou tudo! Que orgulho! Dia completo Treino e água\. Ver a semana Água 8 de 8 Mais Fiz algo Peito e ombro .*Ver o resultado D S T/);
  assert.match(calendario, /Outubro .*Sábado, 24 de outubro Peito e ombro/);
  const fim = noutroApp('?demo=agua-quase', '19', [['abre-agua', {}], ['bebeu', { n: 1 }], ['volta-para-hoje', {}], ['ver-resultado', {}]]).at(-1);
  assert.match(fim, /Série por série|Ver série por série|Continuar/);
  const tirou = noutroApp('?demo=agua-quase', '19', [['abre-agua', {}], ['bebeu', { n: 1 }], ['tira-copo', {}], ['volta-para-hoje', {}]]).at(-1);
  assert.match(tirou, /Feito! Agora descansa\./);
});
