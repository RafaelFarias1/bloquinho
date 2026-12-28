// Os passos 5 e 6 de "Como testar", na conta da pessoa: a noite em duas janelas e sem internet, a chave do Sono e a troca com outro aparelho.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { abreAba } from '../apoio/abas.js';
import { exercicio } from '../apoio/caderno.js';
import { abreApp } from '../apoio/pagina.js';
import { criaBanco, criaSupabaseFalso } from '../apoio/supabase-falso.js';

const ANA = 'ana@teste.app', BIA = 'bia@teste.app', HOJE = '2026-10-24', DA_ANA = 'bloquinho:u:pessoa-1:sono', banco = criaBanco();
const as = (hora, minuto = 0) => new Date(2026, 9, 24, hora, minuto).getTime();
let pagina, outra;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const naoMostra = (...frases) => { for (const frase of frases) assert.ok(!pagina.texto.includes(frase), `Sobra "${frase}" em: ${pagina.texto}`); };
const naConta = () => Object.assign({}, ...banco.tabelas.cuidados.filter((linha) => linha.user_id === 'pessoa-1').map(({ sono }) => sono));
/** O navegador conta às outras abas que esta guardou. */
const guardouNaOutra = async (muda) => {
  muda();
  pagina.avisa('storage', { key: 'bloquinho' });
  await pagina.passa(1);
};
async function entra(email) {
  await pagina.escreve('email', email);
  await pagina.escreve('senha', 'segredo');
  await pagina.envia('entrar');
  await pagina.passa(1000);
}
async function sai() {
  await pagina.toca('aba', { v: 'cuidados' });
  await pagina.toca('abre-conta');
  await pagina.toca('sai-da-conta');
  await pagina.toca('sai-da-conta');
  await pagina.passa(5000);
}

before(async () => {
  for (const email of [ANA, BIA]) banco.criaConta(email, 'segredo');
  banco.tabelas.workouts.push({ tenant_id: 'caderno-1', id: 'peito', name: 'Peito', position: 0, example: false });
  const { id, name, tech, blocks, reps, rest, goal } = exercicio();
  banco.tabelas.exercises.push({ tenant_id: 'caderno-1', id, workout_id: 'peito', name, tech, blocks, reps, rest, goal, position: 0 });
  pagina = await abreApp({ supabase: criaSupabaseFalso(banco), agora: as(22, 30) });
  await entra(ANA);
  outra = await abreAba({ id: 'pessoa-1', email: ANA });
});

test('com duas janelas à vista, a da frente mostra na hora o copo e a hora que a outra guardou', async () => {
  mostra('Água 0 de 8 Comida 0 de 4 Sono 0 h');
  await guardouNaOutra(() => outra.bebeCopos(HOJE, 2));
  mostra('Água 2 de 8');
  await pagina.toca('abre-sono');
  await guardouNaOutra(() => outra.andaHoraDeAcordar(-1));
  mostra('Acordar às 6:45');
  await guardouNaOutra(() => outra.andaHoraDeAcordar(1));
  await pagina.toca('volta-para-hoje');
});

test('a hora de deitar aparece sozinha com o app aberto, com o treino que falta logo abaixo', async () => {
  await pagina.passa(29 * 60e3);
  mostra('Que sede… me dá um copo? Peito 1 exercício Bora!');
  await pagina.passa(60e3);
  mostra('Tô com um sono… Hora de deitar Para acordar às 7:00 com 7 horas. Vou dormir Água 2 de 8 Comida 0 de 4 Sono 0 h Mais Fiz algo O treino de hoje é Peito');
});

test('passo 5: a noite sem internet e em duas abas é uma só, e nada se perde', async () => {
  banco.semInternet = true;
  await pagina.toca('vai-dormir');
  mostra('Acordar às 7:00', 'Acordei!');
  assert.equal(outra.recebeCuidados(), true);
  outra.vaiDormir(as(31));
  await pagina.passa(7 * 3600e3);
  const ids = Object.keys(outra.caderno.sonos);
  assert.equal(ids.length, 1);
  await guardouNaOutra(() => outra.acorda(ids, Date.now()));
  mostra('Sono 7 h ');
  naoMostra('Hora de deitar', 'Acordei!');
  await pagina.toca('abre-sono');
  assert.equal(pagina.html.match(/data-a="corrige-sono"/g).length, 1);
  outra.fecha();
  banco.semInternet = false;
  pagina.avisa('online');
  await pagina.passa(2000);
  assert.deepEqual(Object.keys(naConta()), ids);
  await pagina.toca('volta-para-hoje');
});

test('o "Vou dormir" de outro aparelho abre a tela Dormindo aqui, e quem preenche uma folha não a perde', async () => {
  const linha = banco.tabelas.cuidados.find(({ dia }) => dia === HOJE);
  await pagina.toca('abre-sono');
  await pagina.toca('ja-dormi');
  await pagina.escreve('hora-que-deitou', '14:00');
  Object.assign(linha, { sono: { ...linha.sono, tablet: { deitou: Date.now(), ate: Date.now() + 3600e3, meta: 420, quando: Date.now(), como: null, respondeu: 0 } }, updated_at: 'do-tablet' });
  await pagina.passa(61e3);
  assert.match(pagina.html, /id="hora-que-deitou"[^>]*value="14:00"/);
  await pagina.toca('fecha-folha');
  await pagina.toca('volta-para-hoje');
  mostra('Acordei! Ainda não vou dormir');
  await pagina.toca('nao-vou-dormir');
  await pagina.passa(2000);
  assert.deepEqual(naConta().tablet, { apagado: true });
});

test('passo 6: desligado, o Sono e a noite aberta somem da tela Hoje. Ligado de novo, volta tudo', async () => {
  await pagina.toca('vai-dormir');
  await pagina.passa(1000);
  const guardado = pagina.aparelho.getItem(DA_ANA);
  banco.perfis[0].settings = { ...banco.perfis[0].settings, sonoLigado: { valor: false, quando: Date.now() + 1 } };
  await pagina.passa(61e3);
  pagina.avisa('visibilitychange');
  await pagina.passa(1000);
  naoMostra('Acordei!', 'Sono', 'Hora de deitar');
  mostra('Mais Fiz algo');
  assert.equal(pagina.aparelho.getItem(DA_ANA), guardado, 'nada foi apagado');
  await pagina.toca('aba', { v: 'cuidados' });
  await pagina.toca('liga-sono');
  assert.equal(pagina.acha('app').elementos.find(({ dataset }) => dataset.a === 'liga-sono').getAttribute('aria-checked'), 'true');
  await pagina.toca('aba', { v: 'hoje' });
  mostra('Acordei!');
  await pagina.toca('acordei');
  await pagina.tocaComCalma('volta-para-hoje');
  await pagina.toca('aba', { v: 'cuidados' });
  await pagina.toca('liga-sono');
  await pagina.toca('aba', { v: 'hoje' });
  naoMostra('Sono');
  await pagina.toca('aba', { v: 'cuidados' });
  await pagina.toca('liga-sono');
  await pagina.toca('aba', { v: 'hoje' });
  mostra('Sono 7 h ');
});

test('ao sair com um sono por subir ele fica no aparelho, a outra conta não vê, e na volta ele está lá', async () => {
  banco.semCuidados = true;
  await pagina.toca('abre-sono');
  await pagina.toca('ja-dormi');
  await pagina.toca('dia-do-sono', { d: '2026-10-22' });
  await pagina.escreve('hora-que-deitou', '01:00');
  await pagina.escreve('hora-que-acordou', '04:00');
  await pagina.toca('anota-sono');
  mostra('Quinta-feira, 22 3 h');
  await pagina.toca('volta-para-hoje');
  await sai();
  assert.ok(pagina.aparelho.getItem(DA_ANA));
  await entra(BIA);
  await pagina.toca('abre-sono');
  mostra('Nada anotado ainda.');
  await pagina.toca('volta-para-hoje');
  await sai();
  banco.semCuidados = false;
  await entra(ANA);
  await pagina.toca('abre-sono');
  mostra('Quinta-feira, 22 3 h');
  await pagina.toca('volta-para-hoje');
  await sai();
  assert.equal(pagina.aparelho.getItem(DA_ANA), null, 'tudo subiu, e nada fica');
});
