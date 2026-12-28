// Passo 2 da ficha: criar a conta, anotar, sair e entrar de novo. A conta é de mentira e mora na memória.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { abreApp } from '../apoio/pagina.js';
import { criaBanco, criaSupabaseFalso } from '../apoio/supabase-falso.js';

const EMAIL = 'ana@teste.app', banco = criaBanco();
let pagina;
const nomesGuardados = () => [...pagina.aparelho.dados.keys()].sort();

/** Depois de anotar, o próximo exercício abre sozinho. Sem nada feito nele, a Lista sai direto. */
async function saiDoExercicio() {
  if (pagina.tem('sai-da-serie')) await pagina.tocaComCalma('sai-da-serie');
  if (pagina.tem('volta-para-hoje')) await pagina.toca('volta-para-hoje');
}

async function sai() {
  await saiDoExercicio();
  await pagina.toca('aba', { v: 'cuidados' });
  await pagina.toca('abre-conta');
  await pagina.toca('sai-da-conta');
  await pagina.toca('sai-da-conta');
}

async function entra(senha) {
  await pagina.escreve('email', EMAIL);
  await pagina.escreve('senha', senha);
  await pagina.envia('entrar');
}

before(async () => { pagina = await abreApp({ supabase: criaSupabaseFalso(banco) }); });

test('sem conta, abre a tela de entrar e confere os campos', async () => {
  assert.match(pagina.texto, /Kilo Seu parceiro de treino Entrar Criar conta E-mail Senha/);
  assert.match(pagina.html, /kilo--acena/);
  await pagina.toca('modo-de-entrar', { m: 'criar' });
  await pagina.envia('entrar');
  assert.match(pagina.texto, /Falta o e-mail\./);
  await pagina.escreve('email', ` ${EMAIL.toUpperCase()} `);
  await pagina.escreve('celular', '1198765');
  await pagina.escreve('senha', '123456');
  await pagina.envia('entrar');
  assert.match(pagina.texto, /Põe o celular com DDD/);
});

test('cria a conta e ganha o treino de exemplo', async () => {
  await pagina.escreve('celular', '11987654321');
  await pagina.envia('entrar');
  assert.equal(pagina.aviso, 'Conta criada! Bora treinar.');
  assert.match(pagina.texto, /Oi! Eu sou o Kilo\. .*Montar meu treino Água 0 de 8 Comida 0 de 4 Sono 0 h Mais Fiz algo Ver o treino de exemplo/);
  assert.equal(banco.perfis[0].phone, '+5511987654321');
});

test('o treino anotado sobe para a conta', async () => {
  await pagina.toca('abre-treino');
  await pagina.toca('comeca-treino');
  await pagina.escreve('carga', '20');
  await pagina.toca('so-anotar');
  await pagina.tocaComCalma('anota-exercicio');
  await pagina.passa(1000);
  assert.deepEqual(banco.linhas('exercise_logs', EMAIL).map(({ name, load, total }) => [name, load, total]), [['Supino inclinado com halteres', 20, 30]]);
});

test('ao sair, o aparelho fica sem nada da conta', async () => {
  await sai();
  assert.equal(pagina.aviso, 'Você saiu da conta.');
  assert.match(pagina.texto, /Entrar Criar conta/);
  assert.deepEqual(nomesGuardados(), ['bloquinho:theme']);
});

test('senha errada não entra, e a certa traz o treino de volta', async () => {
  await entra('errada');
  assert.match(pagina.texto, /E-mail ou senha não conferem\./);
  await entra('123456');
  await pagina.toca('abre-treino');
  assert.match(pagina.texto, /1 de 5 feitos/);
  assert.match(pagina.texto, /Supino inclinado com halteres Feito: 20 kg · 30 reps/);
  assert.equal(banco.linhas('exercise_logs', EMAIL).length, 1);
});

test('sem internet o treino fica no aparelho e a Conta avisa', async () => {
  banco.semInternet = true;
  await pagina.toca('faz-exercicio', {}, 1);
  await pagina.toca('so-anotar');
  await pagina.tocaComCalma('anota-exercicio');
  await pagina.passa(1000);
  await saiDoExercicio();
  await pagina.toca('aba', { v: 'cuidados' });
  await pagina.toca('abre-conta');
  assert.match(pagina.texto, /Sem internet: \d alteraç\S+ esperando pra subir\. Tá tudo guardado no aparelho\./);
  banco.semInternet = false;
  await pagina.passa(31e3);
  assert.equal(banco.linhas('exercise_logs', EMAIL).length, 2);
});

test('esqueci a senha manda o link sem dizer se a conta existe', async () => {
  await sai();
  await pagina.toca('modo-de-entrar', { m: 'esqueci' });
  assert.match(pagina.texto, /Voltar Acontece! Eu te mando um link pra criar outra\. .*Esqueci a senha E-mail Mandar o link/);
  await pagina.escreve('email', 'ninguem@teste.app');
  await pagina.envia('entrar');
  assert.match(pagina.texto, /Se ninguem@teste\.app tiver conta, chegou um link/);
  assert.match(pagina.html, /class="balao[^>]*>Confere seu e-mail\.[\s\S]*kilo--joia/);
});

test('sair com um treino ainda sem subir envia antes de limpar o aparelho', async () => {
  await pagina.toca('modo-de-entrar', { m: 'entrar' });
  await entra('123456');
  await pagina.toca('abre-treino');
  await pagina.toca('faz-exercicio', {}, 2);
  await pagina.toca('so-anotar');
  await pagina.tocaComCalma('anota-exercicio');
  assert.equal(banco.linhas('exercise_logs', EMAIL).length, 2, 'o terceiro ainda não subiu');
  let cadernoNaSubida = null;
  banco.antesDe = ({ tabela, acao }) => {
    if (tabela === 'exercise_logs' && acao === 'grava') cadernoNaSubida = pagina.aparelho.getItem('bloquinho:u:pessoa-1');
  };
  await sai();
  assert.ok(cadernoNaSubida, 'subiu com o caderno ainda no aparelho');
  assert.equal(banco.linhas('exercise_logs', EMAIL).length, 3);
  assert.deepEqual(nomesGuardados(), ['bloquinho:theme']);
});

test('esconder o app sobe na hora o que falta', async () => {
  banco.antesDe = () => {};
  await entra('123456');
  await pagina.toca('abre-treino');
  await pagina.toca('faz-exercicio', {}, 3);
  await pagina.toca('so-anotar');
  await pagina.tocaComCalma('anota-exercicio');
  assert.equal(banco.linhas('exercise_logs', EMAIL).length, 3, 'o quarto ainda não subiu');
  document.visibilityState = 'hidden';
  pagina.avisa('visibilitychange');
  await pagina.passa(1);
  document.visibilityState = 'visible';
  assert.equal(banco.linhas('exercise_logs', EMAIL).length, 4);
});

test('sair sem internet não apaga nada da conta quando a internet volta', async () => {
  await saiDoExercicio();
  await pagina.toca('aba', { v: 'cuidados' });
  await pagina.toca('abre-conta');
  await pagina.toca('liga-aviso', { k: 'sound' });
  banco.semInternet = true;
  await sai();
  await pagina.passa(5000);
  assert.deepEqual(nomesGuardados(), ['bloquinho:theme']);
  banco.semInternet = false;
  await pagina.passa(120e3);
  assert.equal(banco.linhas('exercise_logs', EMAIL).length, 4);
});

test('o link da senha abre a tela de senha nova, e a senha escolhida passa a valer', async () => {
  banco.abreLinkDaSenha(EMAIL);
  await pagina.passa(1);
  assert.match(pagina.texto, /Escolhe a senha nova da sua conta\. .*Senha nova Mostrar Salvar a senha/);
  await pagina.escreve('senha', '123');
  await pagina.envia('entrar');
  assert.match(pagina.texto, /A senha precisa de pelo menos 6 caracteres\./);
  await pagina.escreve('senha', 'outra-senha');
  await pagina.envia('entrar');
  assert.equal(pagina.aviso, 'Senha nova salva.');
  await sai();
  await entra('123456');
  assert.match(pagina.texto, /E-mail ou senha não conferem\./);
  await entra('outra-senha');
  assert.ok(pagina.tem('aba', { v: 'cuidados' }));
});
