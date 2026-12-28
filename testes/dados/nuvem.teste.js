import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { explicaErro } from '../../app/dados/erros.js';
import { Nuvem } from '../../app/dados/nuvem.js';
import { criaAparelho, define } from '../apoio/pagina.js';
import { criaBanco, criaSupabaseFalso } from '../apoio/supabase-falso.js';

define('navigator', { onLine: true });
let banco;
beforeEach(() => {
  banco = criaBanco();
  globalThis.localStorage = criaAparelho();
  globalThis.supabase = criaSupabaseFalso(banco);
  globalThis.location = { hash: '', origin: 'https://app.teste', pathname: '/', search: '?demo' };
});

test('cria a conta com o celular, lembra quem entrou e esquece quem saiu', async () => {
  const nuvem = new Nuvem();
  const { pessoa, jaEntrou } = await nuvem.criaConta('ana@teste.app', 'segredo', '+5511987654321');
  assert.deepEqual([pessoa.email, jaEntrou, banco.perfis[0].phone], ['ana@teste.app', true, '+5511987654321']);
  assert.deepEqual(new Nuvem().quemEntrou(), { id: 'pessoa-1', email: 'ana@teste.app' });
  await nuvem.sai();
  assert.equal(nuvem.quemEntrou(), null);
});

test('e-mail repetido e senha errada têm recado', async () => {
  const nuvem = new Nuvem(), recado = (pedido) => pedido.then(() => '', (erro) => nuvem.explicaErro(erro));
  await nuvem.criaConta('ana@teste.app', 'segredo');
  assert.equal(await recado(nuvem.criaConta('ana@teste.app', 'segredo')), 'Esse e-mail já tem conta. Tenta entrar.');
  assert.equal(await recado(nuvem.entra('ana@teste.app', 'errada')), 'E-mail ou senha não conferem.');
  banco.semInternet = true;
  assert.equal(await recado(nuvem.entra('ana@teste.app', 'segredo')), 'Sem internet agora. Tenta de novo quando conectar.');
});

test('com confirmação de e-mail ligada, e-mail repetido volta sem identidade', async () => {
  globalThis.supabase = { createClient: () => ({ auth: { signUp: async () => ({ data: { user: { identities: [] } }, error: null }) } }) };
  await assert.rejects(new Nuvem().criaConta('a', 'b'), { code: 'user_already_exists' });
});

test('o link da senha diz se é para trocar ou se expirou, e o erro sai do endereço', () => {
  const trocas = [];
  globalThis.history = { replaceState: (...dados) => trocas.push(dados[2]) };
  globalThis.location.hash = '#type=recovery&access_token=x';
  assert.equal(new Nuvem().recuperando, true);
  assert.deepEqual(trocas, []);
  globalThis.location.hash = '#error=access_denied&error_code=otp_expired';
  assert.equal(new Nuvem().erroDoLink, 'otp_expired');
  assert.deepEqual(trocas, ['/?demo']);
});

test('mais de mil dias de cuidados vêm inteiros, uma página de cada vez', async () => {
  const dias = Array.from({ length: 1001 }, (_, i) => `dia-${String(i).padStart(4, '0')}`);
  banco.tabelas.cuidados.push(...dias.map((dia) => ({ user_id: 'pessoa-1', dia, habitos: {}, updated_at: 'x' })));
  assert.deepEqual((await new Nuvem().colunaDesde('habitos', 'pessoa-1', 'dia')).map(({ dia }) => dia), dias);
  assert.equal(banco.pedidos.length, 2);
  assert.deepEqual((await new Nuvem().cuidadosDesde('pessoa-1', 'dia')).map(({ dia }) => dia), dias, 'a água também');
  assert.equal(banco.pedidos.length, 4);
});

test('sem o Supabase o app abre e avisa', async () => {
  globalThis.supabase = undefined;
  const nuvem = new Nuvem();
  assert.deepEqual([nuvem.pronta, nuvem.quemEntrou()], [false, null]);
  assert.match(nuvem.explicaErro(null), /Não deu pra carregar a conta/);
  await assert.rejects(nuvem.entra('a', 'b'));
});

test('erros conhecidos e desconhecidos', () => {
  const recados = [{ code: 'weak_password' }, { code: 'same_password' }, { message: 'Email rate limit exceeded' }, { message: 'Auth session missing!' }, { message: 'x' }].map((erro) => explicaErro(erro));
  assert.deepEqual(recados, [
    'A senha precisa de pelo menos 6 caracteres.', 'A senha nova tem que ser diferente da antiga.',
    'Muitas tentativas seguidas. Espera um minutinho.', 'O link expirou. Pede outro em "esqueci a senha".', 'Não deu certo agora. Tenta de novo.',
  ]);
});
