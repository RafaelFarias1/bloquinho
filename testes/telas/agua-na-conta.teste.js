// Os passos 4, 5 e 6 de "Como testar", na conta da pessoa: a chave da Água, os copos sem internet e em duas abas, sair e voltar.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { juntaCopos } from '../../app/nucleo/agua.js';
import { abreAba } from '../apoio/abas.js';
import { exercicio } from '../apoio/caderno.js';
import { abreApp } from '../apoio/pagina.js';
import { criaBanco, criaSupabaseFalso } from '../apoio/supabase-falso.js';

const ANA = 'ana@teste.app', BIA = 'bia@teste.app', HOJE = '2026-10-24', DA_ANA = 'bloquinho:u:pessoa-1:cuidados', banco = criaBanco();
/** acabaSessao é a desta página: a outra aba, que abre no meio, também liga um Supabase no banco. */
let pagina, acabaSessao;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const naConta = () => banco.tabelas.cuidados.find(({ user_id: conta, dia }) => conta === 'pessoa-1' && dia === HOJE)?.agua;
const soma = (agua) => Object.values(agua ?? {}).reduce((a, b) => a + b, 0);
const chave = () => pagina.html.match(/role="switch" aria-checked="(\w+)" data-a="liga-agua"/)[1];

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
  pagina = await abreApp({ supabase: criaSupabaseFalso(banco) });
  ({ acabaSessao } = banco);
  await entra(ANA);
});

test('passo 4: a aba Conta mostra no que o Kilo ajuda, com chave na Água, na Comida, no Sono e nos Hábitos', async () => {
  await pagina.toca('abre-agua');
  await pagina.toca('bebeu', { n: 2 });
  await pagina.toca('abre-meta-da-agua');
  await pagina.toca('anda-meta-da-agua', { d: 1 });
  await pagina.toca('fecha-folha');
  await pagina.toca('volta-para-hoje');
  await pagina.toca('aba', { v: 'cuidados' });
  mostra('No que eu te ajudo? Só aparece o que você ligar. Treino 3 vezes na semana Água 9 copos por dia Comida Sem contar caloria Sono Acordar às 7:00 Hábitos Nenhum ainda Mostrar os hábitos na tela Hoje Escolher o tema Minha conta Hoje Calendário Conta');
  assert.doesNotMatch(pagina.texto, /Meus treinos/);
  assert.equal(pagina.html.match(/role="switch"/g).length, 4);
  assert.equal(chave(), 'true');
});

test('passo 4: desligada, a Água some da tela Hoje sem apagar nada. Ligada de novo, volta como estava', async () => {
  await pagina.toca('liga-agua');
  assert.equal(pagina.acha('app').elementos.find(({ dataset }) => dataset.a === 'liga-agua').getAttribute('aria-checked'), 'false');
  await pagina.toca('aba', { v: 'hoje' });
  mostra('Bora! Comida 0 de 4 Sono 0 h Mais Fiz algo D S T');
  assert.equal(pagina.tem('abre-agua'), false);
  await pagina.passa(1000);
  assert.equal(banco.perfis[0].settings.aguaLigada.valor, false, 'a chave vale em todos os aparelhos');
  await pagina.toca('aba', { v: 'cuidados' });
  assert.equal(chave(), 'false');
  await pagina.toca('liga-agua');
  await pagina.toca('aba', { v: 'hoje' });
  mostra('Água 2 de 9');
});

test('se outro aparelho desliga a Água com a tela dela aberta, a pessoa volta para Hoje', async () => {
  await pagina.toca('abre-agua');
  banco.perfis[0].settings = { ...banco.perfis[0].settings, aguaLigada: { valor: false, quando: Date.now() + 1 } };
  await pagina.passa(61e3);
  pagina.avisa('visibilitychange');
  await pagina.passa(1000);
  mostra('Bora! Comida 0 de 4 Sono 0 h Mais Fiz algo');
  await pagina.toca('aba', { v: 'cuidados' });
  await pagina.toca('liga-agua');
  await pagina.toca('aba', { v: 'hoje' });
});

test('"Escolher o tema" abre os temas e volta para a aba. "Minha conta" abre a Conta com tudo, e o Voltar também volta', async () => {
  await pagina.toca('aba', { v: 'cuidados' });
  await pagina.toca('abre-temas');
  mostra('Qual combina com você?');
  await pagina.toca('prova-tema', { v: 'ceu' });
  await pagina.toca('usa-tema');
  mostra('No que eu te ajudo?');
  await pagina.toca('abre-conta');
  mostra('Voltar Sua conta ana@teste.app Tudo salvo na sua conta. Cores Céu Quando acaba o descanso Bipe Voz do Kilo', 'Pôr na tela do celular Entender as técnicas Sair da conta');
  await pagina.toca('aba', { v: 'cuidados' });
  mostra('No que eu te ajudo?');
  await pagina.toca('aba', { v: 'hoje' });
});

test('passo 5: sem internet e em duas abas nenhum copo se perde, e os treinos continuam subindo', async () => {
  banco.semInternet = true;
  const outra = await abreAba({ id: 'pessoa-1', email: ANA });
  await pagina.toca('abre-agua');
  await pagina.toca('bebeu', { n: 1 });
  outra.bebeCopos(HOJE, 2);
  await pagina.toca('bebeu', { n: 1 });
  mostra('6 de 9 copos');
  outra.fecha();
  assert.equal(soma(naConta()), 2);
  banco.semInternet = false;
  pagina.avisa('online');
  await pagina.passa(1000);
  assert.equal(soma(naConta()), 6);
  await pagina.toca('volta-para-hoje');
  await pagina.toca('novo-treino');
  await pagina.escreve('nome-do-treino', 'Pernas');
  await pagina.toca('edicao-pronta');
  await pagina.toca('volta-para-hoje');
  await pagina.passa(1000);
  assert.ok(banco.linhas('workouts', ANA).some(({ name }) => name === 'Pernas'));
});

test('passo 6: o copo anotado em outro aparelho aparece com o app aberto', async () => {
  const linha = banco.tabelas.cuidados.find(({ dia }) => dia === HOJE);
  linha.agua = juntaCopos(linha.agua, { tablet: 1 });
  mostra('Água 6 de 9');
  await pagina.passa(61e3);
  mostra('Água 7 de 9');
});

test('sair com copos por subir não muda o aviso, e outra conta não vê os copos. Na volta, eles sobem', async () => {
  await pagina.passa(1000);
  banco.semCuidados = true;
  await pagina.toca('abre-agua');
  await pagina.toca('bebeu', { n: 1 });
  await pagina.toca('volta-para-hoje');
  await pagina.toca('aba', { v: 'cuidados' });
  await pagina.toca('abre-conta');
  const botao = pagina.acha('app').elementos.find(({ dataset }) => dataset.a === 'sai-da-conta');
  await pagina.toca('sai-da-conta');
  assert.equal(botao.textContent, 'Toca de novo pra sair');
  await pagina.toca('sai-da-conta');
  await pagina.passa(5000);
  assert.equal(pagina.aviso, 'Você saiu da conta.');
  assert.ok(pagina.aparelho.getItem(DA_ANA), 'os copos esperam no aparelho');
  assert.equal(pagina.aparelho.getItem('bloquinho:u:pessoa-1'), null, 'os treinos saem, como sempre');
  await entra(BIA);
  mostra('Água 0 de 8');
  await sai();
  banco.semCuidados = false;
  await entra(ANA);
  mostra('Água 8 de 9');
  assert.equal(soma(naConta()), 8);
  await sai();
  assert.equal(pagina.aparelho.getItem(DA_ANA), null, 'tudo subiu, e nada fica');
});

test('se a sessão acaba sozinha, os copos por subir também esperam a mesma conta', async () => {
  await entra(ANA);
  banco.semInternet = true;
  await pagina.toca('abre-agua');
  await pagina.toca('tira-copo');
  await pagina.toca('bebeu', { n: 2 });
  acabaSessao();
  await pagina.passa(1);
  assert.equal(pagina.aviso, 'Sua sessão acabou. Entra de novo.');
  banco.semInternet = false;
  await entra(ANA);
  mostra('Água 9 de 9');
});

test('sem internet, quem acabou de entrar e ainda não vê os treinos já anota a água', async () => {
  await sai();
  banco.antesDe = () => { banco.semInternet = true; };
  await entra(ANA);
  mostra('Sem internet. Seus treinos aparecem quando conectar. Montar meu treino Água 0 de 8 Comida 0 de 4 Sono 0 h Mais');
});
