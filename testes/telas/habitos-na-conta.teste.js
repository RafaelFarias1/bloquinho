// O passo 6 de "Como testar", na conta da pessoa: atividade, hábito e marca sem internet e em duas abas, e o hábito apagado em outro lugar.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { habitosDe } from '../../app/nucleo/habitos.js';
import { fichaEmBranco } from '../../app/nucleo/atividades.js';
import { abreAba } from '../apoio/abas.js';
import { exercicio } from '../apoio/caderno.js';
import { abreApp } from '../apoio/pagina.js';
import { criaBanco, criaSupabaseFalso } from '../apoio/supabase-falso.js';

const ANA = 'ana@teste.app', HOJE = '2026-10-24', banco = criaBanco();
let pagina, outra;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const naoMostra = (...frases) => { for (const frase of frases) assert.ok(!pagina.texto.includes(frase), `Sobra "${frase}" em: ${pagina.texto}`); };
const marcasNaConta = () => banco.tabelas.cuidados.find(({ dia }) => dia === HOJE)?.habitos ?? {};
const nomesNaConta = () => Object.values(banco.perfis[0].settings.habitos ?? {}).map(({ nome }) => nome?.valor).sort();
const daOutra = (nome) => habitosDe(outra.caderno, HOJE).find((um) => um.nome === nome);
/** Como quando outra aba guarda algo. */
async function avisa() {
  pagina.avisa('storage', { key: 'bloquinho' });
  await pagina.passa(5);
}
async function cria(nome) {
  await pagina.tocaComCalma('nova-atividade');
  await pagina.toca('cria-um-habito');
  await pagina.escreve('nome-do-habito', nome);
  await pagina.tocaComCalma('dia-do-habito', { v: 6 });
  await pagina.toca('guarda-habito');
}

before(async () => {
  banco.criaConta(ANA, 'segredo');
  banco.tabelas.workouts.push({ tenant_id: 'caderno-1', id: 'peito', name: 'Peito', position: 0, example: false });
  const { id, name, tech, blocks, reps, rest, goal } = exercicio();
  banco.tabelas.exercises.push({ tenant_id: 'caderno-1', id, workout_id: 'peito', name, tech, blocks, reps, rest, goal, position: 0 });
  pagina = await abreApp({ supabase: criaSupabaseFalso(banco) });
  await pagina.escreve('email', ANA);
  await pagina.escreve('senha', 'segredo');
  await pagina.envia('entrar');
  await pagina.passa(1000);
});

test('o hábito e a marca sobem para a conta de quem anotou', async () => {
  mostra('Mais Fiz algo D S T');
  await cria('Ler');
  mostra('Mais Fiz algo Ler 0 de 1 D S T');
  await pagina.tocaComCalma('marca-habito');
  await pagina.passa(1000);
  assert.deepEqual([nomesNaConta(), Object.values(marcasNaConta()).map(({ feito }) => feito)], [['Ler'], [true]]);
});

test('sem internet e com duas abas, o que cada uma anota aparece na outra e sobe inteiro', async () => {
  banco.semInternet = true;
  outra = await abreAba({ id: 'pessoa-1', email: ANA });
  await cria('Meditar');
  outra.criaHabito({ nome: 'Dançar', cara: 'lazer', dias: [6] });
  await avisa();
  mostra('Ler 1 de 1 Meditar 0 de 1 Dançar 0 de 1');
  outra.marcaHabito(HOJE, daOutra('Dançar').id, true);
  await avisa();
  mostra('Dançar 1 de 1');
  outra.anotaAtividade({ ...fichaEmBranco(HOJE, 'Natação'), metros: 1500 });
  await pagina.tocaComCalma('nova-atividade');
  await pagina.toca('escolhe-atividade', { v: 'Corrida' });
  await pagina.escreve('distancia-da-atividade', '5,2');
  await pagina.tocaComCalma('anota-atividade');
  await pagina.tocaComCalma('aba', { v: 'calendario' });
  await pagina.toca('escolhe-dia', { d: HOJE });
  mostra('Natação 30 min 1.500 m', 'Corrida 30 min 5,2 km');
  assert.deepEqual([nomesNaConta(), banco.linhas('sessions', ANA)], [['Ler'], []]);
  banco.semInternet = false;
  pagina.avisa('online');
  await pagina.passa(1000);
  assert.deepEqual(nomesNaConta(), ['Dançar', 'Ler', 'Meditar']);
  assert.equal(Object.values(marcasNaConta()).filter(({ feito }) => feito).length, 2);
  assert.deepEqual(banco.linhas('sessions', ANA).map(({ name, below_note: ficha }) => [name, ficha]).sort(), [['Corrida', '{"metros":5200}'], ['Natação', '{"metros":1500}']]);
});

test('o hábito apagado em outra aba fecha a tela dele, com a pergunta aberta ou não', async () => {
  await pagina.tocaComCalma('aba', { v: 'cuidados' });
  await pagina.toca('abre-habitos');
  outra.volta();
  const { id } = daOutra('Meditar');
  await pagina.toca('abre-habito', { h: id });
  await pagina.toca('apaga-habito');
  outra.apagaHabito(id);
  await avisa();
  mostra('Meus hábitos Ler Seg, ter, qua, qui, sex e sáb Dançar Só sábado');
  naoMostra('Meditar', 'Apagar este hábito?');
});

test('a corrida apagada em outra aba fecha a tela de corrigir', async () => {
  await pagina.toca('sai-dos-habitos');
  await pagina.toca('aba', { v: 'calendario' });
  await pagina.toca('escolhe-dia', { d: HOJE });
  outra.volta();
  const { id } = outra.caderno.sessions.find(({ name }) => name === 'Corrida');
  await pagina.toca('corrige-atividade', { s: id });
  await pagina.toca('troca-de-atividade');
  outra.apagaAtividade(id);
  await avisa();
  mostra('Sua semana', 'Natação 30 min');
  naoMostra('Corrida');
  outra.fecha();
});
