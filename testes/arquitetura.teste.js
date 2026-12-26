// Cobra a organização descrita em docs/arquitetura.md. Se reclamar, mude o código, não este arquivo.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const LIMITE = 300;

const NA_RAIZ = new Set([
  ...['index.html', 'sw.js', 'manifest.webmanifest', 'logo.svg', 'vercel.json', 'README.md', 'AGENTS.md'],
  ...['app', 'docs', 'testes', 'icons', 'supabase'],
]);
/** O app antigo, com o tamanho que cada arquivo tinha. Só pode diminuir. A linha sai daqui quando o arquivo sair. */
const ANTIGOS = {
  'DESIGN.md': 486,
  'PRODUCT.md': 63,
  'css/app.css': 647,
  'css/tokens.css': 113,
  'js/app.js': 1893,
  'js/cloud.js': 326,
  'js/config.js': 7,
  'js/demo.js': 132,
  'js/fx.js': 242,
  'js/theme.js': 2,
  'js/vendor/supabase.js': 11,
};
/** Quem cada pasta de app/ pode usar. A tela também usa a própria pasta, e só ela. */
const PODE_USAR = {
  nucleo: ['nucleo'],
  dados: ['nucleo', 'dados', 'externo'],
  celular: ['nucleo', 'celular'],
  pecas: ['nucleo', 'pecas'],
  casca: ['nucleo', 'dados', 'celular', 'pecas', 'casca'],
  telas: ['nucleo', 'dados', 'celular', 'pecas', 'casca'],
  externo: [],
  estilo: [],
};
/** O que só pode aparecer num lugar. */
const SO_EM = [
  { oque: 'localStorage', acha: /\blocalStorage\b/, onde: /^app\/dados\/aparelho\.js$/ },
  { oque: 'fetch', acha: /\bfetch\(/, onde: /^app\/dados\/nuvem\.js$/ },
  { oque: 'a página (document)', acha: /\bdocument\b/, onde: /^app\/(inicio\.js$|casca\/|celular\/|pecas\/|telas\/)/ },
  { oque: 'valor pendurado em window', acha: /\bwindow\.\w+\s*=[^=]/, onde: /^$/ },
];

const le = (arquivo) => readFileSync(join(RAIZ, arquivo), 'utf8');
const linhas = (arquivo) => le(arquivo).replace(/\n$/, '').split('\n').length;

function arquivosDe(pasta) {
  if (!existsSync(join(RAIZ, pasta))) return [];
  return readdirSync(join(RAIZ, pasta), { withFileTypes: true })
    .filter(({ name }) => !name.startsWith('.'))
    .flatMap((um) => (um.isDirectory() ? arquivosDe(posix.join(pasta, um.name)) : [posix.join(pasta, um.name)]));
}

const doApp = arquivosDe('app');
const nossos = doApp.filter((arquivo) => !arquivo.startsWith('app/externo/'));
const js = nossos.filter((arquivo) => arquivo.endsWith('.js'));
const css = nossos.filter((arquivo) => arquivo.endsWith('.css'));
const semComentario = (texto) => texto.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');

/** Os arquivos do projeto que este usa. */
function usa(arquivo) {
  const achados = semComentario(le(arquivo)).matchAll(/(?:\bfrom|\bimport)\s*\(?\s*['"](\.[^'"]+)['"]/g);
  return [...achados].map(([, caminho]) => posix.join(posix.dirname(arquivo), caminho));
}

const nada = (achados, oque) => assert.deepEqual(achados, [], `${oque}:\n${achados.join('\n')}\n`);

test('a raiz só tem o combinado', () => {
  const antigos = new Set(Object.keys(ANTIGOS).map((arquivo) => arquivo.split('/')[0]));
  const soltos = readdirSync(RAIZ).filter((n) => !n.startsWith('.') && !NA_RAIZ.has(n) && !antigos.has(n));
  nada(soltos, 'Fora do lugar, na raiz');
});

test('o app antigo não ganha arquivo nem cresce', () => {
  const agora = [...arquivosDe('js'), ...arquivosDe('css')];
  nada(agora.filter((arquivo) => !(arquivo in ANTIGOS)), 'Código novo vai em app/');
  const cresceram = Object.entries(ANTIGOS).filter(([a, antes]) => existsSync(join(RAIZ, a)) && linhas(a) > antes);
  nada(cresceram.map(([a, antes]) => `${a}: tinha ${antes}, agora tem ${linhas(a)}`), 'Cresceram');
});

test('cada arquivo de app/ mora numa pasta combinada', () => {
  const fora = doApp.filter((arquivo) => {
    const [, pasta, ...resto] = arquivo.split('/');
    if (resto.length === 0) return pasta !== 'inicio.js';
    return !(pasta in PODE_USAR) || (pasta === 'telas' && resto.length < 2);
  });
  nada(fora, 'Sem lugar certo');
});

test(`nenhum arquivo passa de ${LIMITE} linhas`, () => {
  const medidos = [...js, ...css, ...arquivosDe('testes').filter((a) => a.endsWith('.js')), 'sw.js'];
  nada(medidos.filter((a) => linhas(a) > LIMITE).map((a) => `${a}: ${linhas(a)}`), 'Grandes demais');
});

test('cada pasta só usa quem pode', () => {
  const erros = js.flatMap((arquivo) => {
    const [, pasta, dentro] = arquivo.split('/');
    if (pasta === 'inicio.js') return [];
    return usa(arquivo)
      .filter((usado) => {
        const [app, alvo, tela] = usado.split('/');
        if (app !== 'app') return true;
        if (pasta === 'telas' && alvo === 'telas') return tela !== dentro;
        return !PODE_USAR[pasta]?.includes(alvo);
      })
      .map((usado) => `${arquivo} usa ${usado}`);
  });
  nada(erros, 'Uso proibido');
});

test('ninguém se usa em círculo', () => {
  const vistos = new Map();
  const circulos = [];
  const anda = (arquivo, caminho) => {
    if (vistos.get(arquivo) === 'fim') return;
    if (vistos.get(arquivo) === 'indo') {
      circulos.push([...caminho.slice(caminho.indexOf(arquivo)), arquivo].join(' → '));
      return;
    }
    vistos.set(arquivo, 'indo');
    for (const usado of usa(arquivo).filter((u) => js.includes(u))) anda(usado, [...caminho, arquivo]);
    vistos.set(arquivo, 'fim');
  };
  for (const arquivo of js) anda(arquivo, []);
  nada(circulos, 'Em círculo');
});

test('aparelho, conta e página só são tocados no lugar deles', () => {
  const erros = SO_EM.flatMap(({ oque, acha, onde }) =>
    js.filter((a) => !onde.test(a) && acha.test(semComentario(le(a)))).map((a) => `${a}: ${oque}`),
  );
  nada(erros, 'No lugar errado');
});

test('cor em número só mora em app/estilo/cores.css', () => {
  const comCor = css.filter((a) => a !== 'app/estilo/cores.css' && /#[0-9a-f]{3,8}\b|\brgba?\(/i.test(semComentario(le(a))));
  nada(comCor, 'Use var(--nome)');
});

test('toda conta do núcleo tem teste', () => {
  const contas = js.filter((a) => a.startsWith('app/nucleo/'));
  const falta = contas.filter((a) => !existsSync(join(RAIZ, a.replace(/^app/, 'testes').replace(/\.js$/, '.teste.js'))));
  nada(falta, 'Sem teste');
});

test('o app inteiro está na lista do sw.js, para abrir sem internet', () => {
  const lista = le('sw.js');
  nada(doApp.filter((arquivo) => !lista.includes(`/${arquivo}'`)), 'Falta na lista');
});

test('a versão do sw.js acompanha o app, para o celular buscar o novo', () => {
  if (doApp.length === 0) return;
  const conta = createHash('sha256');
  for (const arquivo of ['index.html', ...doApp].toSorted()) conta.update(arquivo).update(readFileSync(join(RAIZ, arquivo)));
  const certa = `kilo-${conta.digest('hex').slice(0, 8)}`;
  assert.ok(le('sw.js').includes(`VERSAO = '${certa}'`), `Em sw.js, use: const VERSAO = '${certa}';`);
});
