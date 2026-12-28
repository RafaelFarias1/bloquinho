// Passos 2 e 3 de "Como testar": o aviso do deload, os treinos leves e a volta ao treino normal.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { abreApp } from '../apoio/pagina.js';

let pagina;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const naoMostra = (frase) => assert.ok(!pagina.texto.includes(frase), `Sobrou "${frase}" em: ${pagina.texto}`);
const guardado = () => JSON.parse(pagina.aparelho.getItem('bloquinho:u:demo-deload'));

before(async () => { pagina = await abreApp({ busca: '?demo=deload', agora: new Date(2026, 9, 28, 19, 30).getTime() }); });

test('passo 2: o aviso aparece sozinho, e Fechado! deixa a semana leve', async () => {
  mostra('Essa semana é de deload! Pega leve e segue Metade das séries O fogo continua aceso Semana que vem, normal Fechado! Deixa para outra semana');
  assert.ok(pagina.html.includes('kilo--rede'));
  await pagina.toca('aceita-deload');
  mostra('Kilo Escolher meta 6', 'Hoje é leve. Vem comigo! Peito e ombro Treino A, metade das séries');
  assert.ok(pagina.html.includes('kilo--rede'));
});

test('passo 2: onde havia 3 séries aparecem 2, os blocos também, e o cardio e o peso ficam iguais', async () => {
  const { next } = guardado().logs.findLast(({ name }) => name === 'Supino inclinado com halteres');
  await pagina.toca('abre-treino');
  mostra(`Supino inclinado com halteres 2 × 10, ${next} kg`, 'Crucifixo na máquina 3 × 4', 'Elevação lateral 2 blocos', 'Esteira 20 min');
  await pagina.toca('comeca-treino');
  mostra(`${next} kg 10 reps Série 1 de 2`);
});

test('o treino leve não muda o peso e termina na tela calma, sem porcentagem nem motivo', async () => {
  const antes = guardado().logs.findLast(({ name }) => name === 'Supino inclinado com halteres');
  await pagina.tocaComCalma('so-anotar');
  mostra('Boa! Hoje é leve mesmo.', `na próxima ${antes.next} kg Treino leve não muda o peso.`, 'Suas reps de hoje 10 10 Errei');
  await pagina.tocaComCalma('anota-exercicio');
  assert.equal(pagina.aviso, 'Anotado!');
  assert.deepEqual([guardado().logs.at(-1).cfg.leve, guardado().logs.at(-1).verdict], [true, 'keep']);
  await pagina.tocaComCalma('sai-da-serie');
  await pagina.toca('encerra-treino');
  await pagina.toca('encerra-treino');
  mostra('Treino feito! Leve, como combinado Ver série por série Fechar o treino');
  naoMostra('%');
  assert.equal(pagina.tem('abre-motivo'), false);
  await pagina.toca('abre-series');
  mostra('Supino inclinado com halteres leve 10 ×');
  await pagina.toca('fecha-folha');
  await pagina.toca('fecha-resultado');
  mostra('Peito e ombro leve Ver o resultado');
  naoMostra('%');
});

test('no calendário o dia fica com a cor de Igual', async () => {
  await pagina.toca('aba', { v: 'calendario' });
  await pagina.toca('abre-mes');
  await pagina.toca('filtra-mes', { v: 'treino' });
  assert.match(pagina.html, /is-hoje" data-a="escolhe-dia" data-d="2026-10-28"[^>]*><svg[^>]*><circle class="anel-inteiro is-cheia cor-keep"/);
  mostra('Peito e ombro leve Às 19:30, 1 de 5 exercícios.');
  assert.equal(pagina.tem('abre-motivo'), false);
});

test('o histórico mostra o treino leve na lista, e o gráfico não', async () => {
  await pagina.toca('aba', { v: 'hoje' });
  await pagina.toca('abre-treino', { w: 'wA' });
  const pontos = () => [...pagina.html.matchAll(/class="ponto /g)].length;
  await pagina.toca('historico', {}, 0);
  mostra('7 registros', '28/10');
  assert.equal(pontos(), 6);
  await pagina.toca('abre-treino');
  await pagina.toca('volta-para-hoje');
});

test('passo 3: Voltar ao treino normal devolve todas as séries, e o que foi feito continua leve', async () => {
  await pagina.toca('abre-fogo');
  mostra('6 semanas', 'Voltar ao treino normal');
  await pagina.toca('volta-ao-normal');
  mostra('Kilo Escolher meta 6', 'Peito e ombro leve', 'O próximo é Costas');
  await pagina.toca('abre-treino', { w: 'wB' });
  mostra('Puxada frontal 3 × 10', 'Remada curvada 5 × 3');
  await pagina.toca('comeca-treino');
  mostra('Série 1 de 3');
  await pagina.toca('sai-da-serie');
  await pagina.toca('volta-para-hoje');
  await pagina.toca('abre-fogo');
  naoMostra('Voltar ao treino normal');
  assert.deepEqual(guardado().settings.deloads, { '2026-10-25': 'desistiu' });
});
