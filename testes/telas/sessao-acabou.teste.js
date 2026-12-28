// A conta saiu sozinha do celular: o que faltava enviar e o exercício do meio esperam a mesma conta voltar.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { abreApp } from '../apoio/pagina.js';
import { criaBanco, criaSupabaseFalso } from '../apoio/supabase-falso.js';

const ANA = 'ana@teste.app', BIA = 'bia@teste.app', MINUTO = 60e3, banco = criaBanco();
const TEMA = 'bloquinho:theme', CADERNO_DA_ANA = 'bloquinho:u:pessoa-1';
let pagina;
const nomesGuardados = () => [...pagina.aparelho.dados.keys()].filter((nome) => nome !== 'bloquinho:auth').sort();
/** Tudo o que está no celular com o nome da conta da Ana. */
const daAna = () => [...pagina.aparelho.dados].filter(([nome]) => nome.startsWith(CADERNO_DA_ANA));
const registros = () => banco.linhas('exercise_logs', ANA).length;

async function entra(email) {
  await pagina.escreve('email', email);
  await pagina.escreve('senha', 'segredo');
  await pagina.envia('entrar');
  await pagina.passa(1000);
}

async function acabaSessao() {
  banco.acabaSessao();
  await pagina.passa(1);
  assert.equal(pagina.aviso, 'Sua sessão acabou. Entra de novo.');
  assert.match(pagina.texto, /Entrar Criar conta/);
}

async function sai() {
  await pagina.toca('aba', { v: 'cuidados' });
  await pagina.toca('abre-conta');
  await pagina.toca('sai-da-conta');
  await pagina.toca('sai-da-conta');
}

async function comecaExercicio(carga) {
  await pagina.toca('abre-treino');
  await pagina.toca('faz-exercicio', {}, -2);
  await pagina.escreve('carga', carga);
  await pagina.tocaComCalma('comeca-serie');
  await pagina.passa(1000);
}

/** Segura os pedidos à conta até chamar a função que devolve. */
function seguraPedidos() {
  let solta;
  const espera = new Promise((pronto) => { solta = pronto; });
  banco.antesDe = () => espera;
  return async () => {
    banco.antesDe = () => {};
    solta();
    await pagina.passa(1000);
  };
}

before(async () => {
  banco.criaConta(ANA, 'segredo');
  banco.criaConta(BIA, 'segredo');
  pagina = await abreApp({ supabase: criaSupabaseFalso(banco) });
});

test('sem nada por enviar, o caderno sai do celular e só o exercício do meio fica', async () => {
  await entra(ANA);
  await pagina.toca('abre-treino');
  await pagina.toca('comeca-treino');
  await pagina.escreve('carga', '20');
  await pagina.tocaComCalma('comeca-serie');
  await pagina.passa(500);
  await pagina.toca('terminou');
  await pagina.passa(2 * MINUTO);
  assert.match(pagina.texto, /20 kg 10 reps Série 2 de 3/);
  await pagina.passa(10 * MINUTO);
  await acabaSessao();
  assert.deepEqual(nomesGuardados(), [TEMA, `${CADERNO_DA_ANA}:run`]);
});

test('outra conta não vê nem apaga o exercício de quem saiu, nem começando o dela', async () => {
  const antes = daAna();
  assert.equal(antes.length, 1);
  await entra(BIA);
  assert.match(pagina.texto, /Oi! Eu sou o Kilo/);
  await comecaExercicio('5');
  await pagina.toca('terminou');
  await pagina.toca('sai-da-serie');
  await pagina.toca('sai-da-serie');
  await pagina.toca('volta-para-hoje');
  await sai();
  assert.deepEqual(daAna(), antes);
});

test('a mesma conta volta em até 3 horas ao ponto em que parou, depois que os treinos chegam', async () => {
  await pagina.passa(170 * MINUTO);
  const solta = seguraPedidos();
  await entra(ANA);
  assert.match(pagina.texto, /Buscando seus treinos…/, 'os treinos ainda não chegaram');
  await solta();
  assert.match(pagina.texto, /20 kg 10 reps Série 2 de 3/);
});

test('com treino por enviar, o caderno fica guardado e outra conta não vê nem apaga', async () => {
  banco.semInternet = true;
  await pagina.toca('abre-mais');
  await pagina.toca('encerra-serie');
  await pagina.tocaComCalma('anota-exercicio');
  await pagina.passa(1000);
  await acabaSessao();
  banco.semInternet = false;
  const antes = daAna();
  assert.equal(JSON.parse(pagina.aparelho.getItem(CADERNO_DA_ANA)).logs.length, 1);
  await entra(BIA);
  assert.match(pagina.texto, /Oi! Eu sou o Kilo/);
  await pagina.toca('abre-treino');
  assert.doesNotMatch(pagina.texto, /20 kg/);
  await pagina.toca('volta-para-hoje');
  await sai();
  assert.deepEqual(daAna(), antes);
  assert.equal(registros(), 0);
});

test('quando a mesma conta entra de novo, o que faltava é enviado', async () => {
  await entra(ANA);
  assert.equal(registros(), 1);
  await pagina.toca('abre-treino');
  assert.match(pagina.texto, /1 de \d feitos/);
});

test('a conta saiu no meio de uma busca que não respondia: ao entrar de novo, o que faltava é enviado', async () => {
  await pagina.toca('faz-exercicio', {}, 1);
  await pagina.toca('so-anotar');
  const solta = seguraPedidos();
  await pagina.passa(2 * MINUTO);
  pagina.avisa('visibilitychange');
  await pagina.tocaComCalma('anota-exercicio');
  await acabaSessao();
  await entra(ANA);
  await solta();
  assert.equal(registros(), 2);
});

test('o exercício que volta não tira a pessoa da edição: abre na busca seguinte', async () => {
  await comecaExercicio('7');
  await acabaSessao();
  const solta = seguraPedidos();
  await entra(ANA);
  await pagina.toca('novo-treino');
  await solta();
  assert.match(pagina.html, /data-in="nome-do-treino"/);
  await pagina.toca('edicao-pronta');
  await pagina.passa(2 * MINUTO);
  pagina.avisa('visibilitychange');
  await pagina.passa(1000);
  assert.match(pagina.texto, /7 kg/);
  assert.ok(pagina.tem('sai-da-serie'));
});

test('passadas as 3 horas, o exercício não abre mais e sai do celular', async () => {
  await acabaSessao();
  await pagina.passa(180 * MINUTO + 1);
  await entra(ANA);
  assert.match(pagina.texto, /Seu treino tá aberto/);
  assert.equal(pagina.aparelho.getItem(`${CADERNO_DA_ANA}:run`), null);
});

test('quem confirmou sair tem o celular limpo, mesmo se a sessão acabar enquanto sobe', async () => {
  const solta = seguraPedidos();
  await pagina.toca('aba', { v: 'cuidados' });
  await pagina.toca('abre-conta');
  await pagina.toca('liga-aviso', { k: 'sound' });
  await sai();
  assert.ok(pagina.aparelho.getItem(CADERNO_DA_ANA), 'ainda está tentando subir');
  banco.acabaSessao();
  await pagina.passa(1);
  assert.equal(pagina.aviso, 'Você saiu da conta.');
  assert.deepEqual(nomesGuardados(), [TEMA]);
  await solta();
  await pagina.passa(5000);
  assert.deepEqual(nomesGuardados(), [TEMA]);
});
