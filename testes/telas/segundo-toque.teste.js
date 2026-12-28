// Apagar e sair pedem um segundo toque. Se o botão foi desenhado de novo, sem a pergunta à vista, ele pergunta outra vez.
import assert from 'node:assert/strict';
import { before, beforeEach, test } from 'node:test';
import { abreAba } from '../../app/casca/navegacao.js';
import { abreApp } from '../apoio/pagina.js';

let pagina;
const guardado = () => JSON.parse(pagina.aparelho.getItem('bloquinho:u:demo'));

before(async () => { pagina = await abreApp({ busca: '?demo=novo' }); });
beforeEach(() => abreAba('hoje'));

test('fechar a folha de um registro e abrir de novo faz a pergunta voltar', async () => {
  const quantos = () => guardado().logs.length, antes = quantos();
  const fechamentos = [
    () => pagina.toca('fecha-folha', {}, -1), // o botão Fechar
    () => pagina.toca('fecha-folha', {}, 0), // fora da folha
    () => pagina.avisa('keydown', { key: 'Escape', target: {} }),
  ];
  await pagina.toca('abre-treino', { w: 'wC' });
  await pagina.toca('historico');
  for (const fecha of fechamentos) {
    await pagina.toca('abre-registro');
    await pagina.toca('apaga-registro');
    await fecha();
    assert.equal(pagina.tem('apaga-registro'), false);
    await pagina.toca('abre-registro');
    await pagina.toca('apaga-registro');
    assert.equal(quantos(), antes);
    await pagina.toca('fecha-folha');
  }
  await pagina.toca('abre-registro');
  await pagina.toca('apaga-registro');
  await pagina.toca('apaga-registro');
  assert.equal(quantos(), antes - 1, 'dois toques seguidos apagam');
});

test('no calendário, mudar de mês e voltar faz a pergunta voltar', async () => {
  await pagina.toca('aba', { v: 'calendario' });
  await pagina.toca('abre-mes');
  await pagina.toca('nova-atividade');
  await pagina.toca('fiz-outra-coisa');
  await pagina.toca('escolhe-atividade', { v: 'Yoga' });
  await pagina.tocaComCalma('anota-atividade');
  const antes = guardado().sessions.length;
  await pagina.tocaComCalma('apaga-atividade');
  await pagina.toca('muda-mes', { d: -1 });
  await pagina.toca('muda-mes', { d: 1 });
  await pagina.toca('apaga-atividade');
  assert.equal(guardado().sessions.length, antes);
});

test('no calendário, salvar uma correção faz a pergunta voltar', async () => {
  await pagina.toca('aba', { v: 'calendario' });
  await pagina.toca('escolhe-dia', { d: '2026-10-24' });
  const antes = guardado().sessions.length;
  await pagina.toca('apaga-atividade');
  await pagina.toca('corrige-atividade');
  await pagina.toca('anota-atividade');
  await pagina.tocaComCalma('apaga-atividade');
  assert.equal(guardado().sessions.length, antes);
  await pagina.toca('apaga-atividade');
  assert.equal(guardado().sessions.length, antes - 1);
});

test('na conta, trocar o tema faz a pergunta de sair voltar', async () => {
  await pagina.toca('aba', { v: 'cuidados' });
  await pagina.toca('abre-conta');
  await pagina.toca('sai-da-conta');
  await pagina.toca('abre-temas');
  await pagina.toca('prova-tema', { v: 'dark' });
  await pagina.toca('usa-tema');
  await pagina.toca('sai-da-conta');
  assert.ok(pagina.tem('sai-da-conta'), 'continua na conta');
});

test('na série, passar do descanso para a próxima série faz a pergunta de sair voltar', async () => {
  await pagina.toca('abre-treino', { w: 'wC' });
  await pagina.toca('faz-exercicio');
  await pagina.tocaComCalma('terminou');
  await pagina.toca('sai-da-serie');
  await pagina.tocaComCalma('ja-vou');
  await pagina.toca('sai-da-serie');
  assert.ok(pagina.tem('sai-da-serie'), 'a série continua aberta');
  await pagina.toca('sai-da-serie');
  assert.equal(pagina.tem('sai-da-serie'), false);
});

test('passado o tempo da pergunta, quem já está em outra tela não é interrompido', async () => {
  await pagina.toca('abre-treino', { w: 'wC' });
  await pagina.toca('edita-treino');
  await pagina.toca('apaga-treino');
  await pagina.toca('edicao-pronta');
  await pagina.toca('edita-treino');
  const campo = pagina.acha('wname');
  await pagina.passa(4000);
  assert.equal(pagina.acha('wname'), campo, 'a tela não foi desenhada de novo');
});
