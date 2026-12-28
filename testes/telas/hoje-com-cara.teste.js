// Quando a cara de sede, fome ou cansaço entra na tela Hoje, e quem fica com o botão grande em cada momento do dia.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { domingoDe } from '../../app/nucleo/calendario.js';
import { desenha } from '../../app/telas/hoje/tela.js';
import { caderno, registro, rodada } from '../apoio/caderno.js';

const HOJE = '2026-10-24', ONTEM = '2026-10-23', as = (hora, minuto = 0) => new Date(2026, 9, 24, hora, minuto).getTime();
const foi = (como) => ({ quando: 1, como, prato: [] }), copos = (quantos) => ({ [ONTEM]: { agua: { cel: 1 } }, [HOJE]: { agua: { cel: quantos } } });
const noite = (deitou, acordou, como = null) => ({ s: { dia: HOJE, deitou, acordou, meta: 420, quando: 1, como, respondeu: 0 } });
/** O treino de costume é às 18, com um feito ontem. */
const COSTUME = new Date(2026, 9, 23, 18).getTime(), FEITO_ONTEM = { sessions: [rodada({ startedAt: COSTUME, closedAt: COSTUME + 3600e3 })], logs: [registro()] };
const EM_ORDEM = { cuidados: copos(6), comidas: { [HOJE]: { almoco: foi('normal'), lanche: foi('normal') } }, sonos: noite(as(0), as(7)) };
const SEDE = { cuidados: copos(1) }, FOME = { comidas: { [HOJE]: { cafe: foi('nada') } } }, SONO = { sonos: noite(as(1), as(6)) };
const LEVE = { settings: { deloads: { [domingoDe(as(12))]: 'aceitou' } } }, TREINOU = { sessions: [rodada({ startedAt: as(13), closedAt: as(14) })] };
function hoje(agora, ...partes) {
  const pagina = String(desenha({ caderno: caderno(Object.assign({}, FEITO_ONTEM, EM_ORDEM, ...partes)), chegada: 'pronta', agora }));
  return { texto: pagina.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '), pose: pagina.match(/class="kilo kilo--(?:mal kilo--)?((?!cabeca)[\w-]+)"/)[1], botoes: pagina.match(/class="botao/g)?.length ?? 0 };
}

test('longe da hora do treino, a sede e a fome ficam com o botão, e o treino vem logo abaixo da fileira', () => {
  const sede = hoje(as(15), SEDE, FOME);
  assert.match(sede.texto, /Tô seco e com fome… Hora da água Faltam 3 copos para matar a sede\. Bebi! Água 1 de 8 Comida 1 de 4 Sono 7 h Mais Fiz algo O treino de hoje é Peito D S T/);
  assert.deepEqual([sede.pose, sede.botoes], ['sede-e-fome', 1]);
  assert.match(hoje(as(15), FOME).texto, /Minha barriga tá roncando! Hora do lanche Comi! Água/);
  assert.match(hoje(as(21, 1), SEDE).texto, /Hora da água/);
});

test('na hora do treino, a cara e a fala são de sede, e a tela fica só com o cartão do treino', () => {
  for (const agora of [as(17), as(20, 59)]) {
    const { texto, pose, botoes } = hoje(agora, SEDE);
    assert.match(texto, /Que sede… me dá um copo\? Peito 1 exercício Bora! Água 1 de 8/);
    assert.doesNotMatch(texto, /Hora da água|Bebi!/);
    assert.deepEqual([pose, botoes], ['com-sede', 1]);
  }
});

test('quem ainda não tem treino feito vê sempre o treino no botão grande', () => {
  assert.match(hoje(as(15), SEDE, { sessions: [], logs: [] }).texto, /Que sede… me dá um copo\? Peito 1 exercício Bora! Água 1 de 8/);
});

test('com o treino aberto, o botão é "Continuar" e a cara é a de antes', () => {
  const { texto, pose } = hoje(as(15), SEDE, FOME, SONO, { sessions: [...FEITO_ONTEM.sessions, rodada({ id: 'aberta', startedAt: as(14, 50) })] });
  assert.match(texto, /Seu treino tá aberto\. Bora terminar\? Peito 1 exercício Continuar/);
  assert.equal(pose, 'acena');
});

test('forte com algo anotado hoje, acenando sem nada, e nos dois ele chama para o treino', () => {
  const forte = hoje(as(15)), acena = hoje(as(15), { cuidados: {}, comidas: {}, sonos: {} });
  assert.deepEqual([forte.pose, acena.pose], ['exibe', 'acena']);
  for (const { texto } of [forte, acena]) assert.match(texto, /Hoje é dia de peito\. Bora\? Peito 1 exercício Bora!/);
});

test('a manhã, a hora de deitar, as boas-vindas e o dia completo não mudam', () => {
  const exemplo = { ...caderno().workouts[0], example: true }, tudo = { cafe: foi('nada'), almoco: foi('nada'), lanche: foi('nada'), janta: foi('normal') };
  assert.match(hoje(as(11, 30), { cuidados: copos(0) }, FOME, SONO).texto, /Bom dia! Primeiro, a água\. Primeiro copo Acordar dá sede\. Bebi! .* O treino de hoje é Peito D S/);
  assert.equal(hoje(as(23, 15), SEDE, FOME, SONO).pose, 'boceja');
  assert.match(hoje(as(15), SEDE, FOME, SONO, { workouts: [exemplo], sessions: [], logs: [] }).texto, /Oi! Eu sou o Kilo\./);
  const completo = hoje(as(15), SONO, TREINOU, { cuidados: copos(8), comidas: { [HOJE]: tudo } });
  assert.match(completo.texto, /Fechou tudo! Que orgulho!/);
  assert.equal(completo.pose, 'orgulho');
});

test('na semana leve a cara entra se algo falta. Se nada falta, ele balança na rede', () => {
  assert.equal(hoje(as(15), LEVE).pose, 'rede');
  assert.match(hoje(as(15), LEVE).texto, /Hoje é leve\. Vem comigo! Peito Metade das séries Bora!/);
  assert.deepEqual([hoje(as(15), LEVE, SEDE).pose, hoje(as(18), LEVE, FOME).pose], ['com-sede', 'com-fome']);
});

test('depois do treino, o cartão do que falta vem logo abaixo do Kilo, e o resultado em seguida', () => {
  assert.match(hoje(as(15), TREINOU, SEDE, FOME).texto, /Tô seco e com fome… Hora da água Faltam 3 copos para matar a sede\. Bebi! Peito .*Ver o resultado Água 1 de 8/);
  assert.match(hoje(as(18), TREINOU, FOME, SONO).texto, /Fome e sono, tudo junto… Hora da janta Comi! Peito .*Ver o resultado/, 'também na hora de costume');
});

test('depois do treino, só cansado, ele manda descansar sem botão grande. Se nada falta, ele dorme', () => {
  const cansado = hoje(as(15), TREINOU, SONO), bem = hoje(as(15), TREINOU);
  assert.match(cansado.texto, /Feito, mesmo cansado! Agora descansa\. Peito .*Ver o resultado/);
  assert.deepEqual([cansado.pose, cansado.botoes, bem.pose, bem.botoes], ['acabado', 0, 'dorme', 0]);
  assert.match(bem.texto, /Feito! Agora descansa\./);
});

test('cansado antes do treino, o cartão diz por quê, e com o botão em outro cuidado o recado vai junto do treino', () => {
  assert.match(hoje(as(15), SONO).texto, /Dormi mal\. Tô só o pó\. Peito Dormiu 5 h\. Se pesar, vai de leve\. Bora!/);
  assert.match(hoje(as(15), { sonos: noite(as(0), as(7), 'moido') }).texto, /Peito Acordou moído\. Se pesar, vai de leve\. Bora!/);
  assert.match(hoje(as(15), SONO, SEDE).texto, /Seco e sem dormir\. Ai\. Hora da água .* O treino de hoje é Dormiu 5 h\. Se pesar, vai de leve\. Peito/);
});

test('com dieta, o cartão tem a lista da refeição, com o que a pessoa escreveu protegido', () => {
  const dieta = (alimentos) => ({ settings: { segueDieta: { valor: true, quando: 1 }, dieta: { lanche: { alimentos: alimentos.map((nome) => ({ nome, quanto: '1' })), quando: 1 } } } });
  assert.match(hoje(as(15), FOME, dieta(['Iogurte', 'Aveia', 'Maçã'])).texto, /Hora do lanche Iogurte, aveia e maçã Comi!/);
  assert.match(hoje(as(15), FOME, dieta([])).texto, /Hora do lanche Comi!/, 'refeição vazia na dieta');
  assert.match(hoje(as(15), FOME, dieta(['<b>Pão'])).texto, /&lt;b&gt;Pão/);
});
