// A demonstração inteira, de Hoje à Conta. Os números são os que o app mostrava com o visual antigo.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { abreApp } from '../apoio/pagina.js';

let pagina;
const mostra = (...frases) => { for (const frase of frases) assert.ok(pagina.texto.includes(frase), `Falta "${frase}" em: ${pagina.texto}`); };
const guardado = () => JSON.parse(pagina.aparelho.getItem('bloquinho:u:demo'));

before(async () => { pagina = await abreApp({ busca: '?demo' }); });

test('Hoje põe um treino em destaque, com os outros e os dois botões no fim', () => {
  mostra('Kilo Escolher meta 4 Hoje é dia de peito e ombro. Bora? Peito e ombro Treino A, 5 exercícios Bora! Água 6 de 8 Comida 3 de 4 Sono 0 h Mais Fiz algo Ler 10 páginas 3 de 7 D S T Q Q S S Costas Pernas Novo treino Entender as técnicas Hoje Calendário Conta');
});

test('Hoje abre as três primeiras técnicas, e as outras aparecem no botão', async () => {
  await pagina.toca('abre-tecnicas');
  mostra('Eu te explico cada uma', 'Séries normais 3 séries', 'Muscle Round 6 blocos de 4 reps com 10 s de descanso.', 'Cluster set 5 blocos', 'Ver as outras técnicas');
  assert.doesNotMatch(pagina.texto, /Rest-pause|cardio/);
  await pagina.toca('ver-todas-as-tecnicas');
  mostra('Séries normais 3 séries', 'Muscle Round 6 blocos', 'Cluster set 5 blocos', 'Rest-pause Vai até a falha', 'Tempo (cardio) Esteira');
  assert.equal(pagina.tem('ver-todas-as-tecnicas'), false);
  await pagina.toca('aba', { v: 'hoje' });
  mostra('Hoje é dia de peito e ombro. Bora?');
});

test('o cartão abre a lista, e começar vai direto para a série com a carga sugerida', async () => {
  await pagina.toca('abre-treino', { w: 'wB' });
  mostra('Costas Treino B. O último foi em 22/10.', 'Puxada frontal 3 × 10, 69,5 kg', 'Remada baixa 3 × 8 a 12, 64,5 kg', 'Resultado de 22/10');
  await pagina.toca('comeca-treino');
  mostra('Lista 1 de 4 Mais Puxada frontal 69,5 kg 10 reps Série 1 de 3', 'Terminei! Falhei antes Só anotar');
});

test('a carga muda no toque do número, e a da próxima no descanso', async () => {
  await pagina.toca('abre-carga');
  mostra('Quantos quilos?', 'Hoje: 69,5 kg.');
  await pagina.escreve('carga', '60');
  await pagina.toca('fecha-pergunta');
  mostra('Puxada frontal 60 kg');
  await pagina.tocaComCalma('terminou');
  mostra('1:30 Boa! Quantas reps saíram? 10 Depois: série 2 60 kg Já vou');
  await pagina.toca('abre-carga');
  await pagina.toca('muda-carga', { d: '2.5' });
  await pagina.toca('fecha-pergunta');
  mostra('Depois: série 2 62,5 kg');
  await pagina.passa(90e3);
  mostra('62,5 kg 10 reps Série 2 de 3');
});

test('dois toques seguidos no botão grande valem um', async () => {
  await pagina.toca('terminou');
  mostra('Série 2 de 3');
  await pagina.tocaComCalma('terminou');
  await pagina.toca('ja-vou');
  mostra('Já vou');
  await pagina.tocaComCalma('ja-vou');
  await pagina.tocaComCalma('terminou');
  mostra('Fechou todas! Vai subir. Puxada frontal, na próxima 60 63 kg Suas reps de hoje 10 60 kg 10 62,5 kg 10 62,5 kg');
  await pagina.toca('anota-exercicio');
  assert.notEqual(guardado().logs.at(-1).day, '2026-10-24', 'ainda não anotou');
});

test('anotar guarda o exercício e abre sozinho o próximo', async () => {
  await pagina.tocaComCalma('anota-exercicio');
  assert.equal(pagina.aviso, 'Anotado. −8,6% vs. 22/10, bola pra frente.');
  mostra('Lista 2 de 4 Mais Remada curvada', 'Bloco 1 de 5');
  const { loads, reps, day, verdict, next } = guardado().logs.at(-1);
  assert.deepEqual({ loads, reps, day, verdict, next }, { loads: [60, 62.5, 62.5], reps: [10, 10, 10], day: '2026-10-24', verdict: 'up', next: 63 });
});

test('falhar no meio de um bloco acaba o exercício', async () => {
  await pagina.tocaComCalma('falhei');
  mostra('Sem problema. Acontece! Quantas reps saíram? 0 1 2 Voltar, ainda não falhei');
  await pagina.toca('falhei-com', { v: 2 });
  mostra('Pesou hoje. Acontece!', 'Falhou já no 1º bloco.');
  await pagina.tocaComCalma('anota-exercicio');
  mostra('Lista 3 de 4');
});

test('só anotar fecha o treino, e o dia fraco deixa contar o que rolou', async () => {
  for (let i = 0; i < 2; i++) {
    await pagina.tocaComCalma('so-anotar');
    await pagina.tocaComCalma('anota-exercicio');
  }
  mostra('Tem dia que é assim. Você veio, e isso conta.', '% menos que no treino de 22/10', 'Na próxima, baixa o peso Remada curvada', 'Na próxima, põe mais Puxada frontal 60 63 kg');
  await pagina.tocaComCalma('abre-motivo');
  mostra('O que rolou hoje? Marca um ou mais. Dormi mal');
  await pagina.toca('marca-motivo', { k: 'sono' });
  await pagina.escreve('nota-do-motivo', 'dormi <4 horas');
  await pagina.toca('anota-motivo');
  mostra('Dormi mal · “dormi <4 horas” Mudar o que rolou');
  assert.ok(pagina.html.includes('dormi &lt;4 horas'));
});

test('ver série por série compara com a vez passada', async () => {
  await pagina.toca('abre-series');
  mostra('Série por série Puxada frontal −8,6% 10 × 60 kg 10 × 62,5 kg 10 × 62,5 kg Em 22/10:');
  await pagina.toca('fecha-folha');
});

test('fechado o treino, o Kilo dorme e mostra o próximo', async () => {
  await pagina.toca('fecha-resultado');
  mostra('Kilo Escolher meta 4 Feito! Agora descansa.', 'Costas −', 'Ver o resultado Água 6 de 8 Comida 3 de 4 Sono 0 h Mais Fiz algo Ler 10 páginas 3 de 7 D S T Q Q S S O próximo é Pernas', 'Fiz outra atividade Novo treino Entender as técnicas');
});

test('o calendário mostra o dia de hoje e anota jiu-jitsu', async () => {
  await pagina.toca('aba', { v: 'calendario' });
  await pagina.toca('abre-mes');
  await pagina.toca('filtra-mes', { v: 'treino' });
  mostra('Outubro', 'dias de treino em outubro de 2026.', 'Sábado, 24', 'Treino: Costas Água: 6 de 8 copos', 'Costas −', 'Às 19:30, 4 de 4 exercícios.', 'Puxada frontal 60–62,5 kg · 10·10·10 reps', 'Dormi mal · “dormi <4 horas” Mudar o que rolou Abrir o treino');
  await pagina.toca('nova-atividade');
  await pagina.toca('escolhe-atividade', { v: 'Jiu-jitsu' });
  mostra('Jiu-jitsu Hoje De kimono Sem kimono Tempo 90 min', 'Rolas 0', 'Encaixei Armlock');
  await pagina.tocaComCalma('rolas', { d: 1 });
  await pagina.toca('golpe', { v: 'Queda' });
  await pagina.toca('anota-atividade');
  mostra('Jiu-jitsu 90 min De kimono, 1 rola. Encaixei queda. Corrigir Apagar');
  await pagina.tocaComCalma('muda-mes', { d: -1 });
  mostra('Setembro', 'em setembro de 2026');
});

test('o histórico mostra o registro novo e apaga só no segundo toque', async () => {
  await pagina.toca('aba', { v: 'hoje' });
  await pagina.toca('abre-treino', { w: 'wB' });
  await pagina.toca('historico', {}, 0);
  mostra('Séries normais · 7 registros', '24/10 62,5 kg 10 10 10 −8,6%');
  await pagina.toca('abre-registro', {}, 0);
  mostra('Sábado, 24 de outubro 60–62,5 kg · 30 reps −8,6% 10 × 60 kg 10 × 62,5 kg 10 × 62,5 kg Séries normais, às 19:31. Na próxima: 63 kg Em 22/10: 67,5 kg · 10·10·10 reps Apagar Fechar');
  await pagina.toca('apaga-registro', {}, 0);
  assert.equal(guardado().logs.filter(({ eid }) => eid === 'e6').length, 7);
  await pagina.toca('apaga-registro', {}, 0);
  mostra('Séries normais · 6 registros');
  assert.equal(pagina.aviso, 'Registro apagado.');
});

test('a edição muda nome, técnica e números, e cria treino', async () => {
  await pagina.toca('abre-treino', { w: 'wB' });
  await pagina.toca('edita-treino');
  await pagina.escreve('nome-do-treino', 'Costas e bíceps');
  await pagina.toca('escolhe-tecnica');
  await pagina.toca('tecnica', { t: 'time' });
  await pagina.escreve('numero-do-exercicio', '999');
  await pagina.toca('edicao-pronta');
  mostra('Costas e bíceps', 'Puxada frontal 300 min');
  assert.equal(guardado().workouts[1].exercises[0].goal, 300);
  await pagina.toca('volta-para-hoje');
  await pagina.toca('novo-treino');
  await pagina.toca('edicao-pronta');
  assert.equal(guardado().workouts.length, 3, 'treino sem nada escrito não fica');
});

test('a Conta troca o tema e os avisos', async () => {
  await pagina.toca('aba', { v: 'cuidados' });
  await pagina.toca('abre-conta');
  mostra('Sua conta demo@kilo.app Tudo salvo na sua conta. Cores Junto com o celular Quando acaba o descanso Bipe Voz do Kilo', 'Pôr na tela do celular Entender as técnicas Sair da conta');
  await pagina.toca('abre-tecnicas');
  mostra('Conta Técnicas Eu te explico cada uma.');
  await pagina.toca('aba', { v: 'conta' });
  await pagina.toca('abre-temas');
  await pagina.toca('prova-tema', { v: 'dark' });
  await pagina.toca('usa-tema');
  mostra('Cores Floresta Quando acaba o descanso');
  await pagina.toca('liga-aviso', { k: 'sound' });
  assert.deepEqual([guardado().settings.theme, guardado().settings.sound, pagina.aparelho.getItem('bloquinho:theme')], ['dark', true, 'dark']);
});
