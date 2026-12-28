// Os seis passos de "Como testar", na demonstração da meta com a semana de treinos, água, dieta e sono.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { aguaDaHistoria, cadernoDaHistoria, comidaDaHistoria, sonoDaHistoria } from '../../app/dados/historias.js';
import { desenha } from '../../app/telas/meta/tela.js';
import { abreApp } from '../apoio/pagina.js';
import { AGORA } from '../apoio/semanas.js';

let pagina;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const naoMostra = (...frases) => { for (const frase of frases) assert.ok(!pagina.texto.includes(frase), `Sobra "${frase}" em: ${pagina.texto}`); };
const ajustes = () => JSON.parse(pagina.aparelho.getItem('bloquinho:u:demo-meta-dia')).settings;
const barras = () => [...pagina.html.matchAll(/<i class="cor-do-cuidado--(\w+)" style="width:(\d+)%">/g)].map(([, qual, parte]) => `${qual} ${parte}`);
const SEMANA = 'Esta semana Treino 2 de 3 Água 4 de 7 Dieta 3 de 5 Sono 5 de 7 Falta 1 treino. Bora!';
async function vaiPara(...toques) {
  await pagina.toca('volta-para-hoje');
  for (const toque of toques) await pagina.toca(toque);
}
async function liga(...quais) {
  await pagina.toca('volta-para-hoje');
  await pagina.toca('aba', { v: 'cuidados' });
  for (const qual of quais) await pagina.toca(`liga-${qual}`);
  await pagina.toca('aba', { v: 'hoje' });
  await pagina.toca('abre-meta');
}

before(async () => { pagina = await abreApp({ busca: '?demo=meta-dia', agora: AGORA }); });

test('passo 1: a tela da meta mostra a semana dos quatro, sem a parte Até agora', async () => {
  mostra('Kilo 5 de 12');
  await pagina.toca('abre-meta');
  mostra(`5 de 12 semanas Ficar forte até dezembro ${SEMANA}`);
  naoMostra('Até agora', 'A barra começa no domingo.');
  assert.deepEqual(barras(), ['treino 67', 'agua 57', 'comida 60', 'sono 71']);
  assert.ok(pagina.html.includes('Kilo com a barra da meta: 5 de 12 anilhas'));
  assert.equal(pagina.html.match(/class="botao/g).length, 1, 'o botão grande é um só, o do treino');
  assert.ok(pagina.tem('comeca-treino'));
});

test('a demonstração tem os mesmos números em qualquer dia da semana e a qualquer hora', () => {
  for (const dia of [25, 26, 27, 28, 29, 30, 31]) for (const hora of [[0, 4], [5], [12], [23, 50]]) {
    const agora = new Date(2026, 9, dia, ...hora).getTime(), qual = 'meta-dia';
    const caderno = { ...cadernoDaHistoria(qual, agora), cuidados: aguaDaHistoria(qual, agora).dias, comidas: comidaDaHistoria(qual, agora).comidas, sonos: sonoDaHistoria(qual, agora).sonos };
    const texto = (com) => String(desenha({ caderno: com, agora })).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    assert.ok(texto(caderno).includes(SEMANA), `dia ${dia}, ${hora}: ${texto(caderno)}`);
    const hoje = `2026-10-${dia}`, maisAgua = { ...caderno, settings: { ...caderno.settings, metasDaAgua: { [hoje]: { copos: 16, quando: 1 } } } };
    assert.ok(texto(maisAgua).includes(SEMANA), `com a meta de água maior, dia ${dia}, ${hora}: ${texto(maisAgua)}`);
  }
});

test('passo 2: o plano tem as quatro linhas com menos e mais e os dois botões, sem total, anilhas nem deload', async () => {
  await pagina.toca('muda-meta');
  mostra('O que você quer mudar? Toda semana Treinar 3 dias Água por dia 8 copos Seguir a dieta 5 dias Dormir 7 h Meta e prazo Encerrar meta Fechado!');
  naoMostra('Deload', 'anilhas', 'treinos até', 'O número novo');
  for (const acao of ['anda-meta', 'anda-meta-da-agua', 'anda-dias-de-dieta', 'anda-meta-do-sono']) for (const d of [-1, 1]) assert.ok(pagina.tem(acao, { d }), `${acao} ${d}`);
  assert.match(pagina.html, /kilo--aponta/);
});

test('passo 3: a água e o sono mudados no plano, sem o Fechado!, são os das telas deles', async () => {
  const antes = ajustes().metaComPrazo;
  await pagina.toca('anda-meta-da-agua', { d: 1 });
  await pagina.toca('anda-meta-da-agua', { d: 1 });
  await pagina.toca('anda-meta-do-sono', { d: 1 });
  mostra('Água por dia 10 copos', 'Dormir 7 h 30');
  await pagina.toca('abre-meta');
  mostra(SEMANA);
  assert.deepEqual(ajustes().metaComPrazo, antes, 'a meta não muda sem o Fechado!');
  await vaiPara('abre-agua');
  mostra('4 de 10 copos');
  await pagina.toca('agua-de-ontem');
  mostra('8 de 8 copos');
  await pagina.toca('abre-agua');
  await vaiPara('abre-sono');
  mostra('Meta: 7 horas e meia');
});

test('o que muda nas telas da água e do sono muda no plano, com os mesmos limites', async () => {
  await pagina.toca('abre-meta-do-sono');
  await pagina.toca('anda-meta-do-sono', { d: -1 });
  await pagina.toca('fecha-folha');
  await vaiPara('abre-agua', 'abre-meta-da-agua');
  await pagina.toca('anda-meta-da-agua', { d: -1 });
  await pagina.toca('fecha-folha');
  await vaiPara('abre-meta', 'muda-meta');
  mostra('Água por dia 9 copos', 'Dormir 7 h Meta e prazo');
  const anda = async (acao, d, vezes) => { for (let i = 0; i < vezes; i++) await pagina.toca(acao, { d }); };
  await anda('anda-meta-da-agua', 1, 9);
  await anda('anda-meta-do-sono', 1, 12);
  mostra('16 copos', '12 h');
  await anda('anda-meta-da-agua', -1, 14);
  await anda('anda-meta-do-sono', -1, 18);
  mostra('4 copos', '4 h');
  await anda('anda-meta-da-agua', 1, 4);
  await anda('anda-meta-do-sono', 1, 6);
  mostra('8 copos', 'Dormir 7 h Meta e prazo');
});

test('passo 4: os dias de dieta valem já nesta semana, vão de 1 a 7, e as anilhas ficam iguais', async () => {
  await pagina.toca('anda-dias-de-dieta', { d: 1 });
  mostra('Seguir a dieta 6 dias');
  await pagina.toca('abre-meta');
  mostra('5 de 12 semanas', 'Dieta 3 de 6');
  await pagina.toca('muda-meta');
  for (let i = 0; i < 3; i++) await pagina.toca('anda-dias-de-dieta', { d: 1 });
  mostra('Seguir a dieta 7 dias');
  for (let i = 0; i < 9; i++) await pagina.toca('anda-dias-de-dieta', { d: -1 });
  mostra('Seguir a dieta 1 dia Dormir');
  await pagina.toca('fecha-plano');
  mostra('5 de 12 semanas', 'Dieta 3 de 1');
  assert.deepEqual(barras()[2], 'comida 100', 'a barra para no fim, e o número é o que a pessoa fez');
  assert.equal(ajustes().diasDeDieta.valor, 1);
});

test('passo 5: a Água desligada some do plano e da tela da meta, e ligada volta como estava', async () => {
  await liga('agua');
  mostra('Esta semana Treino 2 de 3 Dieta 3 de 1 Sono 5 de 7');
  await pagina.toca('muda-meta');
  mostra('Treinar 3 dias Seguir a dieta 1 dia Dormir 7 h');
  await pagina.toca('abre-meta');
  await liga('comida', 'sono');
  mostra('5 de 12 semanas', 'Esta semana Treino 2 de 3 Falta 1 treino');
  await pagina.toca('muda-meta');
  mostra('Toda semana Treinar 3 dias Meta e prazo');
  await pagina.toca('abre-meta');
  await liga('agua', 'comida', 'sono');
  mostra('Treino 2 de 3 Água 4 de 7 Dieta 3 de 1 Sono 5 de 7');
  await pagina.toca('muda-meta');
  mostra('Treinar 3 dias Água por dia 8 copos Seguir a dieta 1 dia Dormir 7 h');
  await pagina.toca('abre-meta');
});

test('o Treino não tem chave nos cuidados', async () => {
  await pagina.toca('volta-para-hoje');
  await pagina.toca('aba', { v: 'cuidados' });
  assert.deepEqual([...pagina.html.matchAll(/role="switch"[^>]*data-a="([\w-]+)"/g)].map(([, acao]) => acao), ['liga-agua', 'liga-comida', 'liga-sono', 'liga-habitos']);
  await pagina.toca('aba', { v: 'hoje' });
});

test('passo 6: quem não segue uma dieta vê Comer bem no plano e Comida na tela da meta, com a mesma conta', async () => {
  await pagina.toca('abre-comida');
  await pagina.toca('abre-dieta');
  await pagina.toca('para-de-seguir');
  await pagina.passa(500);
  await vaiPara('abre-meta');
  mostra('Água 4 de 7 Comida 3 de 1 Sono 5 de 7');
  naoMostra('Dieta');
  await pagina.toca('muda-meta');
  mostra('Comer bem 1 dia Dormir');
  naoMostra('Seguir a dieta');
});
