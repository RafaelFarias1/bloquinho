import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  daUltimaNoite, diaDoSono, juntaSono, juntaSonos, listaDoSono, minutosDe, montaSono, passouDaHora, responde, semNada, somaDias, sonoDoDia, sonoPorDia, sonosAbertos, trocaHoras, ultimosDias,
} from '../../app/nucleo/sono.js';

const HOJE = '2026-10-24', ONTEM = '2026-10-23', as = (hora, minuto = 0) => new Date(2026, 9, 24, hora, minuto).getTime();
const vazio = { settings: {}, sonos: {} };
const noite = (deitou, acordou, quando = 1) => montaSono(vazio, { deitou, acordou }, quando);
const com = (...sonos) => ({ settings: {}, sonos: Object.fromEntries(sonos.map((sono, i) => [`s${i}`, sono])) });

test('a noite mora no dia em que a pessoa deitou, conta no dia em que ela acordou e guarda a meta que valia', () => {
  const caderno = { ...vazio, settings: { metasDoSono: { [HOJE]: { minutos: 480, quando: 1 } } } };
  const sono = montaSono(caderno, { deitou: as(-1), acordou: as(7) }, 5);
  assert.deepEqual(sono, { dia: ONTEM, meta: 480, deitou: as(-1), acordou: as(7), quando: 5, como: null, respondeu: 0 });
  assert.equal(diaDoSono(sono), HOJE);
  assert.equal(diaDoSono({ deitou: as(-1), semHora: true }), ONTEM);
  assert.equal(noite(as(-25), as(-17)).meta, 420, 'a meta nova não muda os dias passados');
});

test('a conta de todos os dias de uma vez é a mesma de cada dia', () => {
  const caderno = com(noite(as(-1), as(5)), noite(as(13), as(14)), noite(as(-25), as(-17)), { ...noite(as(-50), as(-42)), acordou: undefined, semHora: true }), dias = sonoPorDia(caderno);
  assert.deepEqual([...dias.keys()].sort(), [ONTEM, HOJE]);
  for (const dia of [ONTEM, HOJE]) assert.deepEqual(dias.get(dia), sonoDoDia(caderno, dia));
  assert.deepEqual([dias.get(HOJE).minutos, dias.get(HOJE).parte], [420, 1]);
});

test('entre dois aparelhos valem as últimas horas e a última resposta, cada uma por si, em qualquer ordem', () => {
  const aberto = montaSono(vazio, { deitou: as(-1), ate: as(7) }, 1);
  const celular = responde(trocaHoras(aberto, { deitou: as(-1), acordou: as(7) }, 10), 'novo', 11), tablet = trocaHoras(aberto, { deitou: as(-1), acordou: as(7, 5) }, 20);
  for (const junto of [juntaSono(celular, tablet), juntaSono(tablet, celular)]) assert.deepEqual([junto.acordou, junto.como, junto.ate], [as(7, 5), 'novo', undefined]);
  assert.deepEqual(juntaSono(celular, responde(celular, 'moido', 30)).como, 'moido');
  const junto = juntaSono(celular, tablet);
  assert.deepEqual(juntaSono(junto, tablet), junto, 'juntar de novo não muda nada');
});

test('corrigido em um e apagado em outro, fica apagado, e nada dele sobra', () => {
  const sono = noite(as(-1), as(7)), apagado = semNada(sono), corrigido = trocaHoras(sono, { deitou: as(0), acordou: as(8) }, 99);
  assert.deepEqual(apagado, { dia: ONTEM, apagado: true });
  assert.deepEqual([juntaSono(apagado, corrigido), juntaSono(corrigido, apagado)], [apagado, apagado]);
  assert.deepEqual(juntaSonos({ a: sono }, { a: apagado, b: corrigido }), { a: apagado, b: corrigido });
});

test('a mudança é sempre mais nova que a de antes, mesmo que o relógio volte', () => {
  const sono = noite(as(-1), as(7), 50);
  assert.equal(trocaHoras(sono, { deitou: as(-1), semHora: true }, 10).quando, 51);
  assert.equal(responde({ ...sono, respondeu: 50 }, 'novo', 10).respondeu, 51);
});

test('o tempo que dois sonos repetem conta uma vez só, e o cochilo soma', () => {
  assert.equal(minutosDe([noite(as(-1), as(7)), noite(as(0), as(6))]), 480, 'um dentro do outro');
  assert.equal(minutosDe([noite(as(0), as(7)), noite(as(-1), as(6))]), 480, 'cruzados, em qualquer ordem');
  assert.equal(minutosDe([noite(as(-1), as(7)), noite(as(14), as(14, 30))]), 510);
  assert.equal(minutosDe([{ deitou: as(-1), semHora: true }]), 0);
});

test('o dia soma a noite e o cochilo, e o anel usa a meta que a noite guardou', () => {
  const caderno = com(noite(as(-1), as(2)), noite(as(14), as(14, 30)), noite(as(-25), as(-17)));
  assert.deepEqual(sonoDoDia(caderno, HOJE), { minutos: 210, anotou: true, parte: 0.5 });
  caderno.settings.metasDoSono = { [HOJE]: { minutos: 720, quando: 1 } };
  assert.equal(sonoDoDia(caderno, HOJE).parte, 0.5, 'mudar a meta depois não muda a noite');
  assert.deepEqual(sonoDoDia(vazio, HOJE), { minutos: 0, anotou: false, parte: 0 });
  assert.equal(sonoDoDia(com(noite(as(-5), as(7))), HOJE).parte, 1);
});

test('a lista tem hoje e os seis dias antes, sem o que foi apagado nem a noite aberta', () => {
  const caderno = com(noite(as(-1), as(7)), noite(as(14), as(15)), { ...noite(as(-25), undefined), semHora: true }, montaSono(vazio, { deitou: as(16), ate: as(17) }, 1),
    semNada(noite(as(-2), as(5))), noite(as(-1 - 6 * 24), as(7 - 6 * 24)), noite(as(-1 - 7 * 24), as(7 - 7 * 24)));
  const lista = listaDoSono(caderno, as(18));
  assert.deepEqual(lista.map(({ dia, minutos, sonos }) => [dia, minutos, sonos.map(({ id }) => id)]), [[HOJE, 540, ['s1', 's0']], ['2026-10-22', null, ['s2']], ['2026-10-18', 480, ['s5']]]);
  assert.deepEqual([ultimosDias(as(18)).length, ultimosDias(as(18)).at(-1), somaDias('2026-11-01', -1)], [7, '2026-10-18', '2026-10-31']);
});

test('a noite aberta espera o "Acordei!", a última primeiro, e a esquecida há mais de 7 dias não pergunta mais', () => {
  const aberta = (deitou) => montaSono(vazio, { deitou, ate: deitou + 8 * 3600e3 }, 1);
  const caderno = com(aberta(as(-3)), aberta(as(-1)), aberta(as(-9 * 24)), noite(as(1), as(2)));
  assert.deepEqual(sonosAbertos(caderno, as(6)).map(({ id }) => id), ['s1', 's0']);
  assert.deepEqual([passouDaHora(aberta(as(-1)), as(6, 59)), passouDaHora(aberta(as(-1)), as(7))], [false, true]);
});

test('marcada em dois aparelhos, a noite de hoje é uma só, e a de ontem ou o cochilo de antes são outros', () => {
  const abre = (id, deitou, ate) => ({ id, ...montaSono(vazio, { deitou, ate }, 1) });
  const abertos = [abre('hoje', as(22, 30), as(31)), abre('no-tablet', as(22, 10), as(31)), abre('cochilo', as(14), as(14, 30)), abre('ontem', as(-1), as(7))];
  assert.deepEqual(daUltimaNoite(abertos).map(({ id }) => id), ['hoje', 'no-tablet']);
  assert.deepEqual(daUltimaNoite([]), []);
});
