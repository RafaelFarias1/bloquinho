// O passo 1 de "Como testar", na demonstração da hora de deitar: a tela Hoje de noite, a tela Sono e a pausa para respirar.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { noutroApp } from '../apoio/outro-app.js';
import { abreApp, define } from '../apoio/pagina.js';

let pagina;
const ALARME = 'Eu não desperto. Ponha o alarme do celular.';
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const naoMostra = (...frases) => { for (const frase of frases) assert.ok(!pagina.texto.includes(frase), `Sobra "${frase}" em: ${pagina.texto}`); };

before(async () => { pagina = await abreApp({ busca: '?demo=sono-noite' }); });

test('as três abrem no ponto certo a qualquer hora, também perto da meia-noite', () => {
  for (const hora of ['0, 4', '6, 50', '14', '23, 50']) {
    assert.match(noutroApp('?demo=sono-noite', hora, [])[0], /Dia cheio! Só falta dormir\. Hora de deitar Para acordar às \d+:\d\d com 7 horas\. Vou dormir Água 8 de 8 Sono 7 h 20 Mais/, hora);
    assert.match(noutroApp('?demo=sono-dormindo', hora, [])[0], /Acordar às \d+:\d\d Eu não desperto\. .*Acordei! Ainda não vou dormir/, hora);
    assert.match(noutroApp('?demo=sono-faltou', hora, [])[0], /A que horas você acordou\?.*Acordei agora/, hora);
  }
});

test('passo 1: o cartão mostra a hora de acordar e a meta, e o resultado do treino está a um toque', async () => {
  mostra('Dia cheio! Só falta dormir. Hora de deitar Para acordar às 3:00 com 7 horas. Vou dormir', 'Ver o resultado D S T', 'O próximo é');
  assert.match(pagina.html, /kilo--boceja/);
  naoMostra('Dia completo', 'Feito! Agora descansa.');
  await pagina.toca('ver-resultado');
  assert.match(pagina.texto, /Série por série|Ver série por série|Continuar/);
  await pagina.tocaComCalma('fecha-resultado');
});

test('passo 1: na tela Sono, mudar a hora muda as horas de sono, e a frase do alarme está lá', async () => {
  await pagina.toca('abre-sono');
  mostra('Hoje Agora são 19:30 Tô com um sono…', `Acordar às 3:00 Dá 7 h 30 de sono ${ALARME} Vou dormir Respirar antes Já dormi Meta: 7 horas`);
  await pagina.toca('anda-hora-de-acordar', { d: 1 });
  mostra('Acordar às 3:15 Dá 7 h 45 de sono');
  for (let i = 0; i < 4; i++) await pagina.toca('anda-hora-de-acordar', { d: -1 });
  mostra('Pouquinho… deita já!', 'Acordar às 2:15 Dá 6 h 45 de sono');
});

test('passo 1: a meta muda de meia em meia hora, de 4 a 12, e o Kilo e o cartão acompanham', async () => {
  await pagina.toca('abre-meta-do-sono');
  mostra('Quantas horas por noite?');
  await pagina.toca('anda-meta-do-sono', { d: -1 });
  mostra('Meta: 6 horas e meia', 'Tô com um sono…');
  for (let i = 0; i < 9; i++) await pagina.toca('anda-meta-do-sono', { d: -1 });
  mostra('Meta: 4 horas ', 'Meta 4 h Pronto');
  for (let i = 0; i < 20; i++) await pagina.toca('anda-meta-do-sono', { d: 1 });
  mostra('Meta: 12 horas ');
  for (let i = 0; i < 9; i++) await pagina.toca('anda-meta-do-sono', { d: -1 });
  await pagina.toca('fecha-folha');
  mostra('Meta: 7 horas e meia');
  await pagina.toca('volta-para-hoje');
  mostra('Para acordar às 2:15 com 7 horas e meia.', 'Sono 7 h 20');
});

test('mudar a hora até bem longe não troca a noite pelo cochilo no meio dos toques', async () => {
  await pagina.toca('abre-sono');
  for (let i = 0; i < 30; i++) await pagina.toca('anda-hora-de-acordar', { d: 1 });
  mostra('Acordar às 9:45 Dá 14 h 15 de sono');
  for (let i = 0; i < 30; i++) await pagina.toca('anda-hora-de-acordar', { d: -1 });
  mostra('Acordar às 2:15');
});

test('passo 1: a pausa dura um minuto com a tela acesa, mostra "Pronto!" e não muda sozinha', async () => {
  let acesa = 0, soltou = 0;
  define('navigator', { onLine: true, wakeLock: { request: async () => ({ addEventListener() {}, release: async () => { soltou += 1; } }) } });
  const pede = navigator.wakeLock.request;
  navigator.wakeLock.request = () => { acesa += 1; return pede(); };
  await pagina.toca('respira-antes');
  mostra('Sono 1:00 Puxa o ar Solta devagar Tô melhor');
  assert.match(pagina.html, /kilo--medita/);
  await pagina.passa(20e3);
  assert.equal(pagina.acha('tempo-da-pausa').textContent, '0:40');
  assert.deepEqual([acesa, soltou], [1, 0]);
  await pagina.passa(41e3);
  assert.equal(pagina.acha('tempo-da-pausa').textContent, 'Pronto!');
  assert.equal(soltou, 1);
  await pagina.passa(120e3);
  mostra('Tô melhor');
  await pagina.toca('abre-sono');
  mostra('Vou dormir Respirar antes Já dormi');
});

test('"Tô melhor" no meio da pausa volta na hora, solta a tela do celular, e nada fica anotado', async () => {
  const guardado = () => pagina.aparelho.getItem('bloquinho:u:demo-sono-noite:sono'), antes = guardado();
  let soltou = 0;
  navigator.wakeLock.request = async () => ({ addEventListener() {}, release: async () => { soltou += 1; } });
  await pagina.toca('respira-antes');
  await pagina.passa(5e3);
  await pagina.toca('abre-sono');
  mostra('Vou dormir');
  await pagina.passa(1000);
  assert.deepEqual([soltou, guardado()], [1, antes]);
});

test('o "Vou dormir" da tela Hoje marca a hora, e o segundo toque sem querer não acorda', async () => {
  await pagina.toca('volta-para-hoje');
  await pagina.toca('vai-dormir');
  mostra(`Acordar às 2:15 ${ALARME}`);
  await pagina.toca('acordei');
  mostra('Ainda não vou dormir');
});

test('dormindo com o app aberto, a pergunta aparece quando a hora de acordar passa, e "Acordei agora" some depois de 24 horas', async () => {
  await pagina.passa(8 * 3600e3);
  mostra('A que horas você acordou?', 'Acordei agora', 'Não lembro');
  await pagina.passa(24 * 3600e3);
  pagina.avisa('visibilitychange');
  await pagina.passa(1);
  naoMostra('Acordei agora');
  await pagina.escreve('escolhe-a-hora', '02:10');
  await pagina.toca('acordei-nessa-hora');
  mostra('Falta escolher o dia em que você acordou.');
  assert.match(pagina.html, /id="escolhe-a-hora"[^>]*value="02:10"/, 'a hora escrita continua lá');
  await pagina.toca('dia-que-acordou', { d: '2026-10-24' });
  await pagina.toca('acordei-nessa-hora');
  mostra('Aí você acordou antes de deitar.');
  await pagina.toca('dia-que-acordou', { d: '2026-10-25' });
  await pagina.toca('acordei-nessa-hora');
  mostra('Domingo, 2:10', 'de sono', 'Como você acordou?');
});
