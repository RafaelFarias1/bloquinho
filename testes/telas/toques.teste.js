// Todo botão, campo e formulário escrito numa tela tem quem responda, também ao dedo e ao teclado.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { respostaDe } from '../../app/casca/registro.js';
import { abreApp } from '../apoio/pagina.js';

const APP = fileURLToPath(new URL('../../app/', import.meta.url));
const codigo = readdirSync(APP, { recursive: true }).filter((arquivo) => /^(telas|pecas|casca).*\.js$/.test(arquivo))
  .map((arquivo) => readFileSync(APP + arquivo, 'utf8')).join('\n');
const nomes = (...padroes) => [...new Set(padroes.flatMap((padrao) => [...codigo.matchAll(padrao)].map(([, nome]) => nome)))];
let pagina;

before(async () => { pagina = await abreApp({ busca: '?demo' }); });

test('todo nome escrito na página tem resposta', () => {
  const toques = nomes(/data-a="([\w-]+)"/g, /\bacao: '([\w-]+)'/g, /(?:botaoGrande|botaoLiso|opcao|seta|caminho|chave)\('([\w-]+)'/g, /(?:fecha|volta): '([\w-]+)'/g);
  assert.ok(toques.length > 45, `achou só ${toques.length}`);
  assert.deepEqual(toques.filter((nome) => !respostaDe('toque', nome)), []);
  assert.deepEqual(nomes(/data-in="([\w-]+)"/g).filter((nome) => !respostaDe('escrita', nome) && !respostaDe('mudanca', nome)), []);
  assert.ok(respostaDe('envio', 'entrar'));
});

test('deslizar troca de aba, e puxar da beirada volta', async () => {
  const desliza = async (de, para) => {
    const dedo = (x) => [{ clientX: x, clientY: 300 }];
    pagina.avisa('touchstart', { touches: dedo(de), target: {} });
    pagina.avisa('touchend', { changedTouches: dedo(para) });
    await pagina.passa(1);
  };
  await desliza(300, 100);
  assert.match(pagina.texto, /Sua semana/);
  await desliza(300, 260);
  assert.match(pagina.texto, /Sua semana/, 'dedo curto não troca');
  await desliza(100, 300);
  assert.match(pagina.texto, /Novo treino Entender as técnicas/);
  await desliza(100, 300);
  assert.match(pagina.texto, /Novo treino Entender as técnicas/, 'antes da primeira aba não tem nada');
});

test('Esc fecha a folha de baixo', async () => {
  await pagina.toca('calendario', { d: '2026-10-24' });
  await pagina.toca('muda-semana', { d: -1 });
  await pagina.toca('escolhe-dia', { d: '2026-10-17' });
  await pagina.toca('corrige-atividade');
  assert.match(pagina.texto, /De kimono Sem kimono/);
  pagina.avisa('keydown', { key: 'Escape', target: {} });
  assert.doesNotMatch(pagina.texto, /De kimono Sem kimono/);
});
