// Passos 5 e 6 de "Como testar": na conta da pessoa, criar, mudar os treinos por semana, apagar um treino e encerrar.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { emLinhas } from '../../app/dados/linhas.js';
import { abreApp } from '../apoio/pagina.js';
import { AGORA, semanas } from '../apoio/semanas.js';
import { criaBanco, criaSupabaseFalso } from '../apoio/supabase-falso.js';

const EMAIL = 'ana@teste.app', banco = criaBanco(), NA_CONTA = semanas([3, 3, 3, 3, 3]);
let pagina;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const naConta = () => banco.perfis[0].settings;
/** Muda a conta como se fosse outro aparelho, e volta ao app depois de um tempo fora. */
async function mudaEmOutroAparelho(muda) {
  await pagina.passa(2000);
  muda(naConta());
  await pagina.passa(61e3);
  pagina.avisa('visibilitychange');
  await pagina.passa(2000);
}

before(async () => {
  const { id } = banco.criaConta(EMAIL, 'segredo');
  banco.perfis[0].settings = { ...NA_CONTA.settings, deloads: {} };
  for (const [tabela, umas] of Object.entries(emLinhas(NA_CONTA))) banco.tabelas[tabela].push(...[...umas.values()].map((linha) => ({ tenant_id: 'caderno-1', ...linha })));
  pagina = await abreApp({ agora: AGORA, supabase: criaSupabaseFalso(banco), guardado: { 'bloquinho:auth': JSON.stringify({ access_token: 'x', user: { id, email: EMAIL } }) } });
  await pagina.passa(2000);
});

test('com a semana já batida, a primeira anilha entra na hora e sem festa, e a meta vai para a conta', async () => {
  await pagina.toca('escolhe-meta');
  await pagina.toca('escolhe-tipo', { v: 'corpo' });
  await pagina.toca('escolhe-prazo', { v: 4 });
  await pagina.toca('monta-plano');
  await pagina.toca('fecha-plano');
  mostra('1 de 4 semanas Ganhar corpo até novembro', 'Esta semana Treino 3 de 3');
  await pagina.passa(2000);
  assert.deepEqual([naConta().metaComPrazo.tipo, naConta().metaComPrazo.semanas, naConta().metaComPrazo.desde], ['corpo', 4, '2026-10-25']);
});

test('passo 5: o número de treinos por semana é o mesmo na meta e no fogo', async () => {
  await pagina.toca('muda-meta');
  await pagina.toca('anda-meta', { d: 1 });
  mostra('Treinar 4 dias O número novo começa no domingo.');
  await pagina.toca('fecha-plano');
  mostra('Treino 3 de 3');
  await pagina.toca('volta-para-hoje');
  await pagina.toca('abre-fogo');
  mostra('Treinos por semana 4');
  await pagina.toca('anda-meta', { d: -1 });
  await pagina.toca('volta-para-hoje');
  await pagina.toca('abre-meta');
  await pagina.toca('muda-meta');
  mostra('Treinar 3 dias Água por dia');
  await pagina.toca('abre-meta');
  await pagina.toca('volta-para-hoje');
});

test('antes de apagar um treino, avisa que a anilha sai, e a conta é refeita', async () => {
  await pagina.toca('abre-treino');
  await pagina.toca('historico');
  await pagina.toca('abre-registro', { l: 'r-s4-0' });
  const botao = pagina.camadas.sheetLayer.elementos.find(({ atributos }) => atributos['data-a'] === 'apaga-registro');
  await pagina.toca('apaga-registro');
  assert.equal(botao.textContent, 'O fogo vai de 5 para 4. Sai uma anilha da barra. Apagar mesmo?');
  await pagina.toca('apaga-registro');
  await pagina.toca('abre-treino');
  await pagina.toca('volta-para-hoje');
  mostra('Kilo 0 de 4 4 Hoje é dia de');
});

test('menos treinos por semana pode pôr a última anilha: a Meta batida aparece na hora, sem festa', async () => {
  await mudaEmOutroAparelho((ajustes) => { ajustes.metaComPrazo = { ...ajustes.metaComPrazo, criadaEm: '2026-10-04', desde: '2026-10-04' }; });
  mostra('Kilo 3 de 4');
  await pagina.toca('abre-fogo');
  await pagina.toca('anda-meta', { d: -1 });
  mostra('Meta batida! Treinos em 1 mês 11 Maior fogo 5 semanas');
  assert.doesNotMatch(pagina.texto, /Supino/, 'nenhum peso subiu');
});

test('a meta batida em outro aparelho aparece uma vez, e a encerrada lá some daqui', async () => {
  await pagina.toca('volta-para-hoje');
  await mudaEmOutroAparelho((ajustes) => { ajustes.metaComPrazo = { ...ajustes.metaComPrazo, batida: { ...ajustes.metaComPrazo.batida, vista: false } }; });
  mostra('Meta batida!');
  await pagina.toca('volta-para-hoje');
  mostra('Kilo 4 de 4');
  await mudaEmOutroAparelho((ajustes) => { ajustes.metaComPrazo = null; });
  mostra('Kilo Escolher meta 5');
});

test('passo 6: encerrar pede um segundo toque, some da conta, e os treinos e o fogo ficam', async () => {
  await pagina.toca('escolhe-meta');
  await pagina.toca('monta-plano');
  await pagina.toca('fecha-plano');
  await pagina.toca('muda-meta');
  const botao = pagina.camadas.app.elementos.find(({ atributos }) => atributos['data-a'] === 'encerra-meta'), treinos = banco.tabelas.exercise_logs.length;
  await pagina.toca('encerra-meta');
  assert.equal(botao.textContent, 'Encerrar mesmo?');
  await pagina.toca('encerra-meta');
  mostra('Kilo Escolher meta 5 Hoje é dia de');
  await pagina.passa(2000);
  assert.equal(naConta().metaComPrazo, null);
  assert.equal(banco.tabelas.exercise_logs.length, treinos);
  assert.deepEqual(naConta().metas, { '2026-10-25': 2, '2026-11-01': 2 });
});
