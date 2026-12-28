// A mudança do banco: uma tabela nova, com uma linha por pessoa e por dia, em que cada um só vê e muda o que é dele.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const PASTA = new URL('../../supabase/migrations/', import.meta.url), nome = readdirSync(PASTA).find((arquivo) => arquivo.endsWith('_cuidados.sql'));
const SQL = readFileSync(new URL(nome, PASTA), 'utf8').replace(/--.*$/gm, '');

test('a tabela tem lugar para água, comida, sono e hábitos, e some com a conta', () => {
  assert.match(SQL, /primary key \(user_id, dia\)/);
  assert.match(SQL, /user_id uuid not null[^,]*references auth\.users \(id\) on delete cascade/);
  for (const coluna of ['agua', 'comida', 'sono', 'habitos']) assert.match(SQL, new RegExp(`\\n  ${coluna} jsonb`));
});

test('nenhuma outra tabela muda', () => {
  const tabelas = [...SQL.matchAll(/\b(?:table|on) public\.(\w+)/g)].map(([, tabela]) => tabela);
  assert.ok(tabelas.length > 5);
  assert.deepEqual([...new Set(tabelas)], ['cuidados']);
  assert.doesNotMatch(SQL, /\bdrop\b|\bdelete from\b|\btruncate\b/i);
});

test('cada pessoa só vê e muda os cuidados dela, e quem não entrou não vê nada', () => {
  assert.match(SQL, /alter table public\.cuidados enable row level security/);
  const regras = [...SQL.matchAll(/create policy [^;]+;/g)].map(([regra]) => regra);
  assert.equal(regras.length, 3);
  for (const regra of regras) {
    assert.match(regra, /to authenticated/);
    for (const [, condicao] of regra.matchAll(/(?:using|with check) \((.*?)\)(?= with check|;)/g)) assert.equal(condicao, 'user_id = (select auth.uid())');
  }
  assert.match(SQL, /revoke all on public\.cuidados from anon, authenticated;\s*grant select, insert, update on public\.cuidados to authenticated;/);
});

test('o banco junta o que chega com o que já tem, pelo maior de cada parte', () => {
  assert.match(SQL, /before update on public\.cuidados for each row execute function public\.junta_agua\(\)/);
  assert.match(SQL, /max\(partes\.value::int\)[\s\S]*jsonb_each_text\(old\.agua\)\s*union all[\s\S]*jsonb_each_text\(new\.agua\)[\s\S]*group by partes\.key/);
});
