// A semana na meta, na conta de quem já tinha uma: nada se perde, funciona sem internet e em duas abas, e os dias de dieta ficam fora da meta.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { emLinhas } from '../../app/dados/linhas.js';
import { somaSemanas } from '../../app/nucleo/calendario.js';
import { montaMeta } from '../../app/nucleo/meta-com-prazo.js';
import { abreAba } from '../apoio/abas.js';
import { abreApp } from '../apoio/pagina.js';
import { AGORA, ESTA_SEMANA, semanas } from '../apoio/semanas.js';
import { criaBanco, criaSupabaseFalso } from '../apoio/supabase-falso.js';

/** Quarta, 28 de outubro de 2026. A meta começou há três semanas, na versão de antes. */
const EMAIL = 'ana@teste.app', HOJE = '2026-10-28', ONTEM = '2026-10-27', banco = criaBanco();
const META = montaMeta({ id: 'm1', tipo: 'corpo', semanas: 12, criadaEm: somaSemanas(ESTA_SEMANA, -3) }), CADERNO = semanas([3, 3, 3, 2], { metaComPrazo: META, deloads: {} });
const boa = { como: 'normal', prato: [], quando: 1 };
let pagina, outra;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const naoMostra = (...frases) => { for (const frase of frases) assert.ok(!pagina.texto.includes(frase), `Sobra "${frase}" em: ${pagina.texto}`); };
const naConta = () => banco.perfis[0].settings;
/** O navegador conta às outras abas que esta guardou. */
async function guardouNaOutra(muda) {
  muda();
  pagina.avisa('storage', { key: 'bloquinho' });
  await pagina.passa(1);
}

before(async () => {
  const { id } = banco.criaConta(EMAIL, 'segredo');
  banco.perfis[0].settings = structuredClone(CADERNO.settings);
  for (const [tabela, umas] of Object.entries(emLinhas(CADERNO))) banco.tabelas[tabela].push(...[...umas.values()].map((linha) => ({ tenant_id: 'caderno-1', ...linha })));
  banco.tabelas.cuidados.push({ user_id: id, dia: ONTEM, agua: { tablet: 8 }, comida: { cafe: boa, almoco: boa, janta: boa }, sono: null, habitos: null, updated_at: 'v-1' });
  pagina = await abreApp({ agora: AGORA, supabase: criaSupabaseFalso(banco), guardado: { 'bloquinho:auth': JSON.stringify({ access_token: 'x', user: { id, email: EMAIL } }) } });
  await pagina.passa(2000);
  outra = await abreAba({ id, email: EMAIL });
});

test('quem já tinha uma meta continua com ela, com 5 dias de dieta, e só de olhar nada muda na conta', async () => {
  await pagina.toca('abre-meta');
  mostra('3 de 12 semanas Ganhar corpo até dezembro Esta semana Treino 2 de 3 Água 1 de 7 Comida 1 de 5 Sono 0 de 7 Falta 1 treino. Bora!');
  await pagina.toca('muda-meta');
  mostra('Treinar 3 dias Água por dia 8 copos Comer bem 5 dias Dormir 7 h');
  await pagina.passa(2000);
  assert.deepEqual(naConta(), CADERNO.settings);
});

test('sem internet os números valem na hora do toque, e sobem quando ela volta', async () => {
  banco.semInternet = true;
  await pagina.toca('anda-meta-da-agua', { d: 1 });
  await pagina.toca('anda-dias-de-dieta', { d: -1 });
  await pagina.toca('anda-meta-do-sono', { d: 1 });
  await pagina.toca('abre-meta');
  mostra('Água 1 de 7 Comida 1 de 4');
  banco.semInternet = false;
  pagina.avisa('online');
  await pagina.passa(2000);
  assert.deepEqual([naConta().metasDaAgua[HOJE].copos, naConta().metasDoSono[HOJE].minutos, naConta().diasDeDieta.valor], [9, 450, 4]);
  assert.deepEqual(naConta().metaComPrazo, META, 'a meta continua igual, e a versão anterior do app lê a mesma');
});

test('com duas abas abertas, a tela da meta e o plano mostram na hora o que a outra guardou', async () => {
  outra.volta();
  await guardouNaOutra(() => outra.bebeCopos(HOJE, 9));
  mostra('Água 2 de 7');
  await guardouNaOutra(() => outra.anotaRefeicao(HOJE, 'cafe', { como: 'normal', prato: [] }));
  await guardouNaOutra(() => outra.andaDiasDeDieta(1));
  mostra('Comida 1 de 5');
  await pagina.toca('muda-meta');
  await guardouNaOutra(() => outra.andaMetaDaAgua(1));
  mostra('Água por dia 10 copos Comer bem 5 dias');
  await pagina.toca('anda-dias-de-dieta', { d: 1 });
  outra.volta();
  assert.deepEqual([outra.caderno.settings.diasDeDieta.valor, outra.caderno.settings.metasDaAgua[HOJE].copos], [6, 10]);
  outra.fecha();
});

test('encerrar a meta guarda os dias de dieta, e eles aparecem no próximo plano, antes e depois do Fechado!', async () => {
  await pagina.toca('encerra-meta');
  await pagina.toca('encerra-meta');
  await pagina.passa(2000);
  assert.deepEqual([naConta().metaComPrazo, naConta().diasDeDieta.valor], [null, 6]);
  await pagina.toca('escolhe-meta');
  await pagina.toca('monta-plano');
  mostra('Fiz seu plano. Dá pra mudar! Toda semana Treinar 3 dias Água por dia 10 copos Comer bem 6 dias Dormir 7 h 30 Fechado!');
  naoMostra('Meta e prazo', 'Encerrar meta');
  await pagina.toca('anda-dias-de-dieta', { d: -1 });
  await pagina.toca('troca-meta');
  await pagina.toca('volta-para-hoje');
  mostra('Escolher meta');
  await pagina.passa(2000);
  assert.deepEqual([naConta().metaComPrazo, naConta().diasDeDieta.valor], [null, 5], 'saiu sem o Fechado!: o número ficou, e a meta não foi criada');
  await pagina.toca('escolhe-meta');
  await pagina.toca('monta-plano');
  await pagina.toca('fecha-plano');
  mostra('Comida 1 de 5');
});

test('a água, a comida e o sono cheios não mexem nas anilhas nem no fogo', async () => {
  mostra('0 de 12 semanas');
  await pagina.toca('muda-meta');
  for (let i = 0; i < 4; i++) await pagina.toca('anda-dias-de-dieta', { d: -1 });
  await pagina.toca('abre-meta');
  mostra('0 de 12 semanas', 'Comida 1 de 1');
  await pagina.toca('volta-para-hoje');
  mostra('Kilo 0 de 12 3');
});
