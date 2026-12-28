// A tela de escolher o tema: provar, usar, sair sem usar e seguir o celular. Quem abre o app já tinha o Noite.
import assert from 'node:assert/strict';
import { before, beforeEach, test } from 'node:test';
import { desenha } from '../../app/casca/desenho.js';
import { abreApp } from '../apoio/pagina.js';
import { criaBanco, criaSupabaseFalso } from '../apoio/supabase-falso.js';

const EMAIL = 'ana@teste.app', CADERNO = 'bloquinho:u:pessoa-1', FUNDO = { dark: '#10312d', light: '#d3efdf', noite: '#1e1940', ceu: '#cbe4ff' };
const banco = criaBanco();
let pagina, pintadas;

const naPagina = () => document.documentElement.dataset.theme;
const naBarra = () => pagina.barras.map(({ content }) => content);
const guardado = () => [JSON.parse(pagina.aparelho.getItem(CADERNO)).settings.theme, pagina.aparelho.getItem('bloquinho:theme')];
const ligado = (id) => pagina.acha(id).getAttribute('aria-checked') === 'true';
const marcados = () => Object.keys(FUNDO).filter((valor) => ligado(`tema-${valor}`));
const cores = () => pagina.texto.match(/Cores (.+) Quando acaba/)[1];
/** Da tela dos temas, o Voltar leva para a Conta. Das outras, o caminho é pela aba. */
const vaiParaAConta = async () => {
  if (pagina.tem('aba', { v: 'conta' })) await pagina.toca('aba', { v: 'conta' });
  else {
    await pagina.toca('aba', { v: 'cuidados' });
    await pagina.toca('abre-conta');
  }
};
const abre = async () => {
  await vaiParaAConta();
  await pagina.toca('abre-temas');
};
const usa = async (tema) => {
  await abre();
  await pagina.toca('prova-tema', { v: tema });
  await pagina.toca('usa-tema');
};

before(async () => {
  const { id } = banco.criaConta(EMAIL, 'segredo');
  pagina = await abreApp({
    supabase: criaSupabaseFalso(banco), guardado: {
      'bloquinho:auth': JSON.stringify({ user: { id, email: EMAIL } }), 'bloquinho:install-seen': '1', 'bloquinho:theme': 'noite',
      [CADERNO]: JSON.stringify({ workouts: [], logs: [], sessions: [], settings: { seeded: true, theme: 'noite' } }),
    },
  });
  pintadas = [naPagina(), ...naBarra()];
});

beforeEach(async () => {
  pagina.mudaACorDoCelular(false);
  await pagina.passa(1000);
});

test('passo 2: quem tinha o Noite abre o app roxo, e o botão da Conta mostra "Noite"', async () => {
  assert.deepEqual(pintadas, ['noite', FUNDO.noite, FUNDO.noite]);
  await vaiParaAConta();
  assert.equal(cores(), 'Noite');
  assert.match(pagina.html, /data-a="abre-temas"[^>]*>Noite<svg/, 'com a setinha');
});

test('a tela mostra os quatro temas, cada um com as cores e o Kilo dele', async () => {
  await abre();
  assert.match(pagina.texto, /Voltar Qual combina com você\? Floresta Menta Noite Céu Mudar junto com o celular Usar este/);
  const quadros = [...pagina.html.matchAll(/class="tema" data-theme="(\w+)"><svg class="kilo kilo--(\w+)"/g)].map(([, tema, pose]) => [tema, pose]);
  assert.deepEqual(quadros, [['dark', 'acena'], ['light', 'joia'], ['noite', 'oculos'], ['ceu', 'abraca']]);
  assert.deepEqual([marcados(), ligado('junto')], [['noite'], false]);
});

test('passo 1: cada toque pinta a tela sem guardar, e ao sair sem usar a cor de antes volta', async () => {
  await usa('noite');
  await abre();
  for (const tema of ['dark', 'light', 'noite', 'ceu']) {
    await pagina.toca('prova-tema', { v: tema });
    assert.deepEqual([naPagina(), ...naBarra(), ...marcados()], [tema, FUNDO[tema], FUNDO[tema], tema]);
    assert.deepEqual(guardado(), ['noite', 'noite']);
  }
  assert.match(pagina.html, /data-a="aba" data-volta data-v="conta"/, 'puxar da beirada também sai');
  await vaiParaAConta();
  assert.deepEqual([naPagina(), ...naBarra(), cores()], ['noite', FUNDO.noite, FUNDO.noite, 'Noite']);
  assert.deepEqual(guardado(), ['noite', 'noite']);
});

test('redesenhada no meio da prova, a tela continua com o tema provado, e nada fica guardado', async () => {
  await abre();
  await pagina.toca('prova-tema', { v: 'ceu' });
  desenha();
  assert.deepEqual([naPagina(), marcados(), guardado()], ['ceu', ['ceu'], ['noite', 'noite']]);
});

test('passo 3: "Usar este" guarda o Céu no aparelho e na conta, e volta para a Conta', async () => {
  await usa('ceu');
  assert.deepEqual([naPagina(), cores(), guardado()], ['ceu', 'Céu', ['ceu', 'ceu']]);
  await pagina.passa(1000);
  assert.equal(banco.perfis[0].settings.theme, 'ceu');
});

test('quem tinha escuro ou claro continua com o mesmo, agora Floresta e Menta', async () => {
  await usa('dark');
  assert.deepEqual([cores(), guardado()], ['Floresta', ['dark', 'dark']]);
  await usa('light');
  assert.deepEqual([cores(), guardado()], ['Menta', ['light', 'light']]);
});

test('ligar a chave mostra o tema do celular sem guardar, e tocar num tema desliga a chave', async () => {
  await usa('noite');
  await abre();
  await pagina.toca('junta-com-celular');
  assert.deepEqual([naPagina(), ...naBarra(), ...marcados(), ligado('junto')], [undefined, FUNDO.light, FUNDO.dark, 'light', true]);
  assert.deepEqual(guardado(), ['noite', 'noite']);
  await pagina.toca('prova-tema', { v: 'ceu' });
  assert.deepEqual([naPagina(), marcados(), ligado('junto')], ['ceu', ['ceu'], false]);
  await pagina.toca('junta-com-celular');
  await vaiParaAConta();
  assert.deepEqual([naPagina(), cores(), guardado()], ['noite', 'Noite', ['noite', 'noite']], 'nem a chave fica guardada');
});

test('desligar a chave nela mesma não troca a cor: fica o tema que o celular escolheu', async () => {
  pagina.mudaACorDoCelular(true);
  await abre();
  await pagina.toca('junta-com-celular');
  await pagina.toca('junta-com-celular');
  assert.deepEqual([naPagina(), marcados(), ligado('junto')], ['dark', ['dark'], false]);
  await pagina.toca('usa-tema');
  assert.deepEqual([cores(), guardado()], ['Floresta', ['dark', 'dark']]);
});

test('passos 5 e 6: com a chave em uso, a Conta mostra "Junto com o celular" e o app muda com ele', async () => {
  await abre();
  await pagina.toca('junta-com-celular');
  await pagina.toca('usa-tema');
  assert.deepEqual([cores(), guardado()], ['Junto com o celular', ['auto', 'auto']]);
  await pagina.toca('abre-temas');
  assert.deepEqual([marcados(), ligado('junto')], [['light'], true]);
  pagina.mudaACorDoCelular(true);
  assert.deepEqual([marcados(), ligado('junto')], [['dark'], true]);
  assert.equal(naPagina(), undefined, 'sem tema na página, o estilo segue o celular');
  await vaiParaAConta();
  assert.equal(naPagina(), undefined);
});

test('se a sessão acaba enquanto a pessoa prova um tema, a tela de entrar abre na cor guardada', async () => {
  await usa('noite');
  await pagina.passa(1000);
  await abre();
  await pagina.toca('prova-tema', { v: 'ceu' });
  banco.acabaSessao();
  await pagina.passa(1);
  assert.match(pagina.texto, /Entrar Criar conta/);
  assert.deepEqual([naPagina(), pagina.aparelho.getItem('bloquinho:theme')], ['noite', 'noite']);
});
