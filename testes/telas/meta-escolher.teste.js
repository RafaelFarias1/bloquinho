// Passo 1 de "Como testar": sem meta, o convite no alto de Hoje, a escolha, o plano e a mudança.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { abreApp } from '../apoio/pagina.js';
import { AGORA } from '../apoio/semanas.js';

let pagina;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const naoMostra = (frase) => assert.ok(!pagina.texto.includes(frase), `Sobrou "${frase}" em: ${pagina.texto}`);
const guardada = () => JSON.parse(pagina.aparelho.getItem('bloquinho:u:demo-meta-nova')).settings.metaComPrazo;
const marcadas = () => [...pagina.html.matchAll(/data-v="(\w+)" role="radio" aria-checked="true"/g)].map(([, qual]) => qual);
const prazos = () => [...pagina.html.matchAll(/data-a="escolhe-prazo" data-v="(\d+)"/g)].map(([, semanas]) => +semanas);

before(async () => { pagina = await abreApp({ busca: '?demo=meta-nova', agora: AGORA }); });

test('Escolher meta fica entre o nome e o fogo, e abre a pergunta', async () => {
  mostra('Kilo Escolher meta 2 Hoje é dia de');
  await pagina.toca('escolhe-meta');
  mostra('Hoje Qual é a sua meta? Ficar forte Ganhar corpo Secar Ter energia Em quanto tempo? 1 mês 2 meses 3 meses 6 meses Vai até janeiro. São 12 semanas. Montar meu plano');
  assert.deepEqual(marcadas(), ['forte', '12']);
  assert.deepEqual(['treina', 'exibe', 'trota', 'espreguica'].filter((pose) => !pagina.html.includes(`kilo--${pose}`)), []);
});

test('escolher muda o que está marcado e a data, sem guardar nada', async () => {
  await pagina.toca('escolhe-tipo', { v: 'secar' });
  await pagina.toca('escolhe-prazo', { v: 4 });
  assert.deepEqual(marcadas(), ['secar', '4']);
  mostra('Vai até novembro. São 4 semanas.');
  assert.equal(guardada(), undefined);
});

test('o plano começa com o número do fogo, e voltar não perde a escolha', async () => {
  await pagina.toca('monta-plano');
  mostra('Voltar Secar, 1 mês Fiz seu plano. Dá pra mudar!', 'Treinos por semana 3 12 treinos até novembro 4 semanas, 4 anilhas Deload a cada 6 semanas Fechado!');
  assert.equal(pagina.tem('encerra-meta'), false);
  await pagina.toca('troca-meta');
  assert.deepEqual(marcadas(), ['secar', '4']);
  await pagina.toca('escolhe-prazo', { v: 12 });
  await pagina.toca('monta-plano');
  await pagina.toca('anda-meta', { d: 1 });
  mostra('Treinos por semana 4 48 treinos até janeiro');
  await pagina.toca('anda-meta', { d: -1 });
  assert.equal(guardada(), undefined);
});

test('Fechado! cria a meta e abre a tela dela', async () => {
  await pagina.toca('fecha-plano');
  mostra('Hoje Mudar 0 de 12 semanas Secar até janeiro Esta semana 0 de 3 Até agora 0 de 36 treinos Faltam 3 treinos. Bora!');
  assert.ok(pagina.html.includes('Kilo com a barra da meta: 0 de 12 anilhas'));
  const { id, ...resto } = guardada();
  assert.ok(id);
  assert.deepEqual(resto, { tipo: 'secar', semanas: 12, criadaEm: '2026-10-25', desde: '2026-10-25', semData: false, batida: null });
  await pagina.toca('volta-para-hoje');
  mostra('Kilo 0 de 12 2 Hoje é dia de');
  naoMostra('Escolher meta');
  assert.ok(pagina.html.includes('aria-label="Sua meta: 0 de 12 anilhas"'));
});

test('a escolha nova só vale no Fechado!, e a data de começo fica', async () => {
  const antes = guardada();
  await pagina.toca('abre-meta');
  await pagina.toca('muda-meta');
  mostra('Voltar Secar, 3 meses O que você quer mudar?', 'Meta e prazo Encerrar meta Fechado!');
  await pagina.toca('troca-meta');
  mostra('Sua meta Qual é a sua meta?');
  await pagina.toca('escolhe-tipo', { v: 'energia' });
  await pagina.toca('escolhe-prazo', { v: 26 });
  await pagina.toca('monta-plano');
  mostra('Ter energia, 6 meses', '78 treinos até abril 26 semanas, 26 anilhas');
  await pagina.toca('abre-meta');
  mostra('Secar até janeiro');
  assert.deepEqual(guardada(), antes, 'voltou sem fechar');
  await pagina.toca('muda-meta');
  await pagina.toca('troca-meta');
  await pagina.toca('escolhe-tipo', { v: 'energia' });
  await pagina.toca('escolhe-prazo', { v: 26 });
  await pagina.toca('monta-plano');
  await pagina.toca('fecha-plano');
  mostra('0 de 26 semanas Ter energia até abril');
  assert.deepEqual(guardada(), { ...antes, tipo: 'energia', semanas: 26 });
});

test('semanas depois, o prazo que já acabou não aparece mais', async () => {
  await pagina.passa(6 * 7 * 864e5);
  await pagina.toca('volta-para-hoje');
  await pagina.toca('volta-para-hoje');
  await pagina.toca('abre-meta');
  mostra('0 de 26 semanas Ter energia até maio', 'Até agora 0 de 78 treinos');
  await pagina.toca('muda-meta');
  await pagina.toca('troca-meta');
  assert.deepEqual(prazos(), [8, 12, 26]);
});
