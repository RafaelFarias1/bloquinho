// Passo 5 de "Como testar": na conta da pessoa, o fogo bate com as semanas treinadas, espera os treinos chegarem e avisa antes de apagar.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { emLinhas } from '../../app/dados/linhas.js';
import { abreApp } from '../apoio/pagina.js';
import { AGORA, semanas } from '../apoio/semanas.js';
import { criaBanco, criaSupabaseFalso } from '../apoio/supabase-falso.js';

const EMAIL = 'ana@teste.app', banco = criaBanco();
/** Na conta, quatro semanas e a atual. O aparelho ficou sem abrir e só tem a primeira. */
const NA_CONTA = semanas([3, 3, 3, 3, 1]), NO_APARELHO = { ...NA_CONTA, sessions: NA_CONTA.sessions.slice(0, 3), logs: NA_CONTA.logs.slice(0, 3) };
let pagina, telaAntesDaConta;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };

before(async () => {
  const { id } = banco.criaConta(EMAIL, 'segredo'), linhas = emLinhas(NA_CONTA);
  banco.perfis[0].settings = NA_CONTA.settings;
  for (const [tabela, umas] of Object.entries(linhas)) banco.tabelas[tabela].push(...[...umas.values()].map((linha) => ({ tenant_id: 'caderno-1', ...linha })));
  banco.antesDe = async ({ tabela }) => {
    if (tabela === 'profiles') telaAntesDaConta ??= String(document.getElementById('app').innerHTML);
  };
  const { workouts, logs, sessions, settings } = NO_APARELHO;
  pagina = await abreApp({
    agora: AGORA, supabase: criaSupabaseFalso(banco), guardado: {
      'bloquinho:auth': JSON.stringify({ access_token: 'x', user: { id, email: EMAIL } }),
      [`bloquinho:u:${id}`]: JSON.stringify({ workouts, logs, sessions, settings }),
    },
  });
  await pagina.passa(2000);
});

test('enquanto a conta não responde, o app não diz que o fogo apagou', () => {
  assert.match(telaAntesDaConta, /aria-label="Fogo apagado"/);
  assert.doesNotMatch(telaAntesDaConta, /Esfriou/);
  assert.equal(banco.perfis[0].settings.fogoApagado, undefined);
});

test('o fogo conta as semanas passadas que já estavam anotadas', async () => {
  mostra('Kilo Escolher meta 4 Hoje é dia de');
  await pagina.toca('abre-fogo');
  mostra('Recorde: 4 4 semanas Mais 4 e o fogo cresce. Treinos desta semana 1 de 3');
});

test('a meta escolhida vai para a conta', async () => {
  await pagina.toca('anda-meta', { d: 1 });
  await pagina.passa(2000);
  assert.deepEqual(banco.perfis[0].settings.metas, { '2026-10-25': 4 });
  await pagina.toca('volta-para-hoje');
});

/** Toca em apagar e devolve a pergunta que o botão passa a mostrar. */
async function pergunta(id) {
  await pagina.toca('abre-registro', { l: id });
  const botao = pagina.camadas.sheetLayer.elementos.find(({ atributos }) => atributos['data-a'] === 'apaga-registro');
  await pagina.toca('apaga-registro');
  return botao.textContent;
}

test('antes de apagar um treino antigo, avisa se isso mexe no fogo', async () => {
  await pagina.toca('abre-treino');
  await pagina.toca('historico');
  await pagina.toca('ver-todos');
  assert.equal(await pergunta('r-s4-0'), 'Apagar mesmo?', 'o desta semana não muda o fogo');
  await pagina.toca('fecha-folha');
  assert.equal(await pergunta('r-s2-0'), 'O fogo vai de 4 para 1. Apagar mesmo?');
  await pagina.toca('apaga-registro');
  assert.equal(pagina.aviso, 'Registro apagado.');
  await pagina.toca('abre-treino');
  await pagina.toca('volta-para-hoje');
  mostra('Kilo Escolher meta 1 Hoje é dia de');
});
