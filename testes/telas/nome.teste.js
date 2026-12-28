// O nome Kilo, o ícone e a tela de abertura, e nada do app antigo no que a pessoa lê.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { before, test } from 'node:test';
import { abreApp, define } from '../apoio/pagina.js';

const inteiro = (caminho) => readFileSync(new URL(`../../${caminho}`, import.meta.url));
const le = (caminho) => inteiro(caminho).toString('utf8');
const DESCRICAO = 'Kilo: seu parceiro de treino. Conta as séries e o descanso e diz quando subir o peso.';
const casca = le('index.html'), manifesto = JSON.parse(le('manifest.webmanifest'));
const etiqueta = (nome) => casca.match(new RegExp(`<meta (?:name|property)="${nome}" content="([^"]*)"`))[1];

let pagina;
before(async () => { pagina = await abreApp({ busca: '?demo=novo' }); });

/** O que a pessoa lê agora, com o recado e o que só quem ouve a tela escuta. */
function confereNome(onde) {
  const ouve = [...pagina.html.matchAll(/(?:aria-label|placeholder|value)="([^"]*)"/g)].map(([, texto]) => texto);
  assert.doesNotMatch([pagina.texto, pagina.aviso, ...ouve].join(' '), /bloquinho|cadern/i, onde);
}

test('nenhuma tela fala em Bloquinho nem em caderno', async () => {
  const caminho = [
    ['aba', { v: 'hoje' }], ['abre-treino', { w: 'wA' }], ['edita-treino'], ['edicao-pronta'], ['historico'], ['abre-registro'], ['fecha-folha'], ['abre-treino'],
    ['comeca-treino'], ['terminou'], ['ja-vou'], ['falhei'], ['fecha-pergunta'], ['abre-mais'], ['fecha-pergunta'], ['so-anotar'], ['anota-exercicio'], ['sai-da-serie'],
    ['encerra-treino'], ['encerra-treino'], ['abre-motivo'], ['fecha-folha'], ['abre-series'], ['fecha-folha'], ['fecha-resultado'],
    ['aba', { v: 'calendario' }], ['abre-mes'], ['filtra-mes', { v: 'treino' }], ['nova-atividade'], ['escolhe-atividade', { v: 'Jiu-jitsu' }], ['anota-atividade'],
    ['aba', { v: 'cuidados' }], ['abre-conta'], ['abre-tecnicas'], ['aba', { v: 'conta' }], ['abre-instalar'], ['fecha-instalar'], ['sai-da-conta'], ['sai-da-conta'],
    ['modo-de-entrar', { m: 'criar' }], ['modo-de-entrar', { m: 'entrar' }], ['modo-de-entrar', { m: 'esqueci' }],
  ];
  confereNome('ao abrir');
  for (const [toque, dados] of caminho) {
    await pagina.tocaComCalma(toque, dados);
    confereNome(toque);
  }
});

test('o passo a passo de instalar chama o app de Kilo em cada aparelho', async () => {
  const { desenha } = await import('../../app/telas/instalar/tela.js');
  const texto = (aparelho, temConvite) => String(desenha({ aparelho, temConvite, endereco: 'app.teste' }));
  assert.match(texto('iphone', false), /Pronto, o Kilo aparece lá\./);
  assert.match(texto('android', false), /Pronto, o Kilo aparece lá\./);
  assert.match(texto('android', true), /Instalar o Kilo/);
  assert.match(texto('outro', false), /O Kilo foi feito pro celular\./);
  define('navigator', { onLine: true, userAgent: 'Android' });
  pagina.avisa('appinstalled');
  assert.equal(pagina.aviso, 'Pronto! O Kilo tá na sua tela.');
});

test('no código do app, o nome antigo só aparece nos nomes guardados, que não mudam', () => {
  const doApp = readdirSync(new URL('../../app/', import.meta.url), { recursive: true }).filter((nome) => /\.(js|css)$/.test(nome) && !nome.startsWith('externo'));
  const textos = [...doApp.map((nome) => `app/${nome}`), 'index.html', 'manifest.webmanifest', 'logo.svg'];
  assert.deepEqual(textos.filter((nome) => /bloquinho(?!:)/i.test(le(nome))), []);
});

test('o título, a tela de início e a descrição dizem Kilo', () => {
  assert.match(casca, /<title>Kilo<\/title>/);
  assert.deepEqual([etiqueta('apple-mobile-web-app-title'), etiqueta('og:title'), manifesto.name, manifesto.short_name], ['Kilo', 'Kilo', 'Kilo', 'Kilo']);
  assert.deepEqual([etiqueta('description'), etiqueta('og:description'), manifesto.description], [DESCRICAO, DESCRICAO, DESCRICAO]);
});

test('o ícone é o do desenho, e o app instalado continua sendo o mesmo', () => {
  const icones = readdirSync(new URL('../../docs/desenho/icones/', import.meta.url));
  assert.deepEqual(readdirSync(new URL('../../icons/', import.meta.url)).sort(), icones.filter((nome) => nome !== 'logo.svg').sort());
  for (const nome of icones) assert.ok(inteiro(nome === 'logo.svg' ? nome : `icons/${nome}`).equals(inteiro(`docs/desenho/icones/${nome}`)), nome);
  for (const { src } of manifesto.icons) assert.ok(icones.includes(src.replace('/icons/', '')), src);
  assert.deepEqual([manifesto.id, manifesto.start_url, manifesto.scope], ['/', '/', '/']);
});

test('a tela de abertura e a barra do celular têm o verde escuro do Kilo', () => {
  const verde = le('app/estilo/cores.css').match(/\[data-theme="dark"\]\{[^}]*--fundo:(#\w+)/)[1];
  assert.deepEqual([manifesto.background_color, manifesto.theme_color], [verde, verde]);
});
