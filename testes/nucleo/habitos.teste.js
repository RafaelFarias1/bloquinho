import assert from 'node:assert/strict';
import { test } from 'node:test';
import { diaCompleto } from '../../app/nucleo/dia.js';
import { fogoDe } from '../../app/nucleo/fogo.js';
import {
  comOuSemODia, diasEscritos, eraDiaDoHabito, faltaNoHabito, foiFeito, habitoDe, habitoEmBranco, habitosDaSemana, habitosDe, habitosDeHoje, habitosFeitos, habitosLigados, juntaMarcas, marca, montaHabito, mudaNoHabito,
  pausaNoHabito, semAsDosApagados, semanaDoHabito,
} from '../../app/nucleo/habitos.js';
import { montaAtividade, fichaEmBranco } from '../../app/nucleo/atividades.js';
import { diasDaSemana } from '../../app/nucleo/calendario.js';
import { AGORA, semanas } from '../apoio/semanas.js';

/** A semana vai de domingo, 18, a sábado, 24 de outubro de 2026. */
const as10 = (dia) => new Date(2026, 9, dia, 10).getTime(), chave = (dia) => `2026-10-${dia}`;
const UTEIS = [1, 2, 3, 4, 5], ler = (dias = UTEIS, criado = 1) => montaHabito({ nome: ' Ler ', cara: 'ler', dias }, as10(criado));
/** feitos são os dias do mês com a marca. */
const com = (habito, feitos = []) => ({ settings: { habitos: { h: habito } }, marcas: Object.fromEntries(feitos.map((dia) => [chave(dia), { h: { feito: true, quando: 1 } }])) });
const semana = (caderno, dia) => { const { feitos, total } = semanaDoHabito(caderno, 'h', as10(dia)); return `${feitos} de ${total}`; };

test('o hábito só aparece nos dias escolhidos, e a conta da semana é sobre eles', () => {
  const caderno = com(ler(), [19, 20, 21]);
  assert.deepEqual([18, 19, 23, 24].map((dia) => habitosDeHoje(caderno, as10(dia)).length), [0, 1, 1, 0]);
  assert.equal(semana(caderno, 21), '3 de 5');
  assert.equal(semana(caderno, 26), '0 de 5', 'no domingo começa outra semana');
});

test('mudar os dias vale de hoje em diante, e o que valia antes continua na conta', () => {
  const antes = habitoDe(com(ler()), 'h', chave(21)), novo = mudaNoHabito(ler(), { ...antes, dias: [6] }, antes, as10(21));
  assert.deepEqual(novo.dias, { '2026-10-01': { valor: UTEIS, quando: as10(1) }, '2026-10-21': { valor: [6], quando: as10(21) } });
  assert.deepEqual(['nome', 'cara'].map((campo) => novo[campo].quando), [as10(1), as10(1)], 'só o que mudou leva a hora de agora');
  assert.equal(semana(com(novo, [19, 20]), 21), '2 de 3', 'segunda e terça da época antiga, e o sábado novo');
  assert.deepEqual([20, 21, 24].map((dia) => eraDiaDoHabito(com(novo), 'h', chave(dia))), [true, false, true]);
  assert.equal(semana(com(novo, [19, 20, 21]), 21), '3 de 4', 'a marca feita antes de mudar não some da conta');
});

test('pausado, o hábito some de hoje e continua na lista. Retomado, as marcas voltam e os dias parados não contam', () => {
  const pausado = pausaNoHabito(ler(), true, as10(20)), retomado = pausaNoHabito(pausado, false, as10(22));
  assert.deepEqual([habitosDeHoje(com(pausado), as10(20)), habitosDe(com(pausado), chave(20)).map((um) => um.pausado)], [[], [true]]);
  assert.deepEqual(habitosDeHoje(com(retomado), as10(22)).map(({ nome }) => nome), ['Ler']);
  assert.equal(semana(com(retomado, [19, 20]), 22), '2 de 4', 'a marca do dia em que pausou continua, e a quarta parada não conta');
  const noMesmoDia = pausaNoHabito(pausaNoHabito(ler(), true, as10(22)), false, as10(22));
  assert.equal(semana(com(noMesmoDia, [19]), 22), '1 de 5');
  assert.ok(noMesmoDia.pausas[chave(22)].quando > as10(22), 'a última vale mesmo no mesmo instante');
});

test('antes de o hábito existir nenhum dia conta, nem ontem', () => {
  const caderno = com(ler(UTEIS, 21), [21]);
  assert.equal(semana(caderno, 21), '1 de 3');
  assert.equal(eraDiaDoHabito(caderno, 'h', chave(20)), false);
});

test('os hábitos vêm do mais velho para o mais novo, sem os apagados, e a chave desligada esconde todos', () => {
  const settings = { habitos: { b: ler(UTEIS, 9), a: ler(UTEIS, 10), morto: { apagado: true }, c: ler(UTEIS, 2) } };
  assert.deepEqual(habitosDe({ settings }, chave(21)).map(({ id }) => id), ['c', 'b', 'a']);
  assert.equal(habitoDe({ settings }, 'morto', chave(21)), undefined);
  assert.deepEqual([habitosLigados({ settings: {} }), habitosDe({ settings: {} }, chave(21))], [true, []]);
  const desligada = { settings: { ...settings, habitosLigados: { valor: false, quando: 1 } } };
  assert.deepEqual([habitosDeHoje({ settings }, as10(21)).length, habitosDeHoje(desligada, as10(21)).length, habitosDe(desligada, chave(21)).length], [3, 0, 3]);
});

test('vale uma marca por dia, a última. No mesmo instante, os dois aparelhos escolhem a mesma', () => {
  const feita = marca(null, true, 5), desfeita = marca(feita, false, 1);
  assert.deepEqual([feita, desfeita], [{ feito: true, quando: 5 }, { feito: false, quando: 6 }]);
  const daqui = { [chave(21)]: { h: feita } }, deLa = { [chave(21)]: { h: desfeita, outro: feita } };
  assert.deepEqual(juntaMarcas(daqui, deLa), deLa);
  assert.deepEqual(juntaMarcas(deLa, daqui), deLa);
  assert.equal(foiFeito({ marcas: deLa }, 'h', chave(21)), false);
  const empate = { [chave(21)]: { h: { feito: false, quando: 5 } } };
  assert.deepEqual(juntaMarcas(daqui, empate), juntaMarcas(empate, daqui));
});

test('as marcas de um hábito apagado saem de todos os dias, e as outras ficam', () => {
  const uma = marca(null, true, 1), marcas = { [chave(20)]: { h: uma }, [chave(21)]: { h: uma, outro: uma } };
  assert.deepEqual(semAsDosApagados({ settings: { habitos: { h: { apagado: true } } } }, marcas), { [chave(20)]: {}, [chave(21)]: { outro: uma } });
  assert.equal(semAsDosApagados({ settings: {} }, marcas), marcas);
});

test('a ficha nova vem como no desenho, e pede o nome e de 1 a 7 dias', () => {
  assert.deepEqual(habitoEmBranco(), { nome: '', cara: 'ler', dias: UTEIS });
  assert.deepEqual([{ nome: '  ', dias: [1] }, { nome: 'Ler', dias: [] }, { nome: 'Ler', dias: [0] }].map(faltaNoHabito), ['Escreve qual é o hábito.', 'Escolhe pelo menos um dia.', null]);
  assert.deepEqual([comOuSemODia([1, 5], 3), comOuSemODia([1, 3, 5], 3)], [[1, 3, 5], [1, 5]]);
  assert.deepEqual([[0, 1, 2, 3, 4, 5, 6], [6], [1, 3, 5]].map(diasEscritos), ['Todo dia', 'Só sábado', 'Seg, qua e sex']);
});

/** A linha do hábito na semana que começa neste dia de outubro: # feito, o faltou e . sem nada. null se ele não aparece. */
const linha = (caderno, domingo) => habitosDaSemana(caderno, diasDaSemana(chave(domingo))).map(({ dias }) => dias.map((dia) => ({ feito: '#', faltou: 'o' })[dia] ?? '.').join(''))[0] ?? null;

test('na semana, a marca enche mesmo fora do dia combinado, o dia combinado sem marca fica apagado, e o resto não tem nada', () => {
  assert.equal(linha(com(ler(), [18, 19, 21]), 18), '##o#oo.');
  assert.equal(linha(com(ler(UTEIS, 21)), 18), '...ooo.', 'antes de existir, nada');
  assert.equal(linha(com(ler(UTEIS, 21)), 11), null, 'nem linha nas semanas antes dele');
  assert.equal(linha(com(ler([1], 21)), 18), '.......', 'criado depois do dia dele, já tem a linha');
});

test('mudar os dias não muda as semanas passadas', () => {
  const antes = habitoDe(com(ler()), 'h', chave(21)), caderno = com(mudaNoHabito(ler(), { ...antes, dias: [6] }, antes, as10(21)));
  assert.deepEqual([11, 18, 25].map((domingo) => linha(caderno, domingo)), ['.ooooo.', '.oo...o', '......o']);
});

test('o pausado continua nas semanas em que valia, e some das que ficou pausado inteiras', () => {
  const pausado = pausaNoHabito(ler(), true, as10(21));
  assert.deepEqual([11, 18, 25].map((domingo) => linha(com(pausado), domingo)), ['.ooooo.', '.oo....', null]);
  assert.equal(linha(com(pausado, [26]), 25), '.#.....', 'o que foi feito aparece sempre');
  assert.equal(linha(com(pausaNoHabito(pausado, false, as10(28))), 25), '...ooo.', 'de volta, vale dali em diante');
});

test('desligados ou apagados, os hábitos somem de todas as semanas, e ligados de novo voltam', () => {
  const caderno = com(ler(), [19]), desligado = { ...caderno, settings: { ...caderno.settings, habitosLigados: { valor: false, quando: 1 } } };
  assert.deepEqual([linha(desligado, 18), habitosFeitos(desligado, chave(19)).length, linha(caderno, 18), habitosFeitos(caderno, chave(19)).map(({ nome }) => nome)], [null, 0, '.#oooo.', ['Ler']]);
  assert.deepEqual(habitosFeitos(caderno, chave(20)), []);
  assert.equal(linha({ ...caderno, settings: { habitos: { h: { apagado: true } } } }, 18), null);
});

test('atividade e hábito não contam para o foguinho, para a meta nem para o dia completo', () => {
  const treinos = semanas([3, 3, 1]), hoje = '2026-10-28';
  const comTudo = {
    ...treinos, settings: { ...treinos.settings, habitos: { h: ler([0, 1, 2, 3, 4, 5, 6]) } }, marcas: { [hoje]: { h: marca(null, true, AGORA) } },
    sessions: [...treinos.sessions, ...['Corrida', 'Futebol', 'Leitura'].map((nome, i) => montaAtividade(fichaEmBranco(hoje, nome), `a${i}`, AGORA))],
  };
  assert.deepEqual(fogoDe(comTudo, AGORA), fogoDe(treinos, AGORA));
  assert.equal(diaCompleto(comTudo, AGORA), diaCompleto(treinos, AGORA));
  const semCuidados = { ...comTudo.settings, ...Object.fromEntries(['aguaLigada', 'comidaLigada', 'sonoLigado'].map((nome) => [nome, { valor: false, quando: 1 }])) };
  assert.equal(diaCompleto({ ...comTudo, settings: semCuidados }, AGORA), false, 'o hábito feito não completa o dia sozinho');
});
