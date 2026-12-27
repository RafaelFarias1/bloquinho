import assert from 'node:assert/strict';
import { test } from 'node:test';
import { avalia } from '../../app/nucleo/progressao.js';
import { configuracao } from '../../app/nucleo/tecnicas.js';
import { explicaVeredito } from '../../app/nucleo/veredito.js';
import { exercicio } from '../apoio/caderno.js';

function explica(tech, mudancas, reps, { carga = 40, minutos, km } = {}) {
  const cfg = configuracao(exercicio(tech, mudancas));
  const { titulo, texto } = explicaVeredito(cfg, avalia(cfg, reps, carga, minutos), reps, km);
  return `${titulo}: ${texto}`;
}

test('séries normais', () => {
  assert.equal(explica('normal', {}, [10, 10, 10]), 'Fechou todas! Vai subir.: Fechou 3 × 10. Próximo treino: 42 kg.');
  assert.equal(explica('normal', {}, [13, 13, 13]), 'Fechou todas! Vai subir mais.: Fechou 3 × 10. Sobrou gás, dá pra subir mais. Próximo treino: 44 kg.');
  assert.equal(explica('normal', {}, [10, 9, 8]), 'Boa! Repete o peso.: Fez 10, 9 e 8 reps. Mesma carga no próximo treino, tenta fechar 3 × 10.');
  assert.equal(explica('normal', {}, [5, 5, 5]), 'Pesou hoje. Acontece!: Fez 5, 5 e 5 reps, longe das 10 por série. Próximo treino: uns 36 kg.');
  assert.equal(explica('normal', {}, [10, 10, 10], { carga: null }), 'Fechou todas!: Fechou 3 × 10.');
});

test('faixa de reps', () => {
  const faixa = { goal: 5, reps: 9 };
  assert.equal(explica('normal', faixa, [9, 9, 9]), 'Fechou todas! Vai subir.: Chegou nas 9 reps em todas as séries. Próximo treino: 42 kg.');
  assert.equal(explica('normal', faixa, [7, 6, 6]), 'Boa! Repete o peso.: Fez 7, 6 e 6 reps, dentro da faixa. Mesma carga no próximo treino, tenta chegar nas 9 em todas as séries.');
  assert.equal(explica('normal', faixa, [4, 4, 4]), 'Pesou hoje. Acontece!: Fez 4, 4 e 4 reps, abaixo da faixa de 5 a 9. Próximo treino: uns 36 kg.');
});

test('blocos', () => {
  assert.equal(explica('muscle', {}, [4, 4, 4, 4, 4, 5]), 'Fechou tudo! Vai subir.: Fechou os 6 blocos e fez 5 reps no último. Próximo treino: 42 kg.');
  assert.equal(explica('muscle', {}, [4, 1]), 'Pesou hoje. Acontece!: Falhou já no 2º bloco. O alvo é falhar entre o 3º e o 4º. Próximo treino: uns 36 kg.');
  assert.equal(explica('muscle', {}, [4, 4, 4, 2]), 'Boa! Repete o peso.: Falhou no 4º bloco. Tá na zona certa. Mesma carga no próximo treino, tenta passar do 4º bloco.');
  assert.equal(explica('muscle', {}, [4, 4, 4, 4, 4, 2]), 'Boa! Repete o peso.: Falhou no 6º bloco. Tá quase fechando tudo. Mesma carga no próximo treino, tenta fechar o 6º bloco.');
});

test('rest-pause e cardio', () => {
  assert.equal(explica('restpause', {}, [10, 6, 4]), 'Bateu a meta! Vai subir.: Somou 20 reps e bateu a meta de 20. Próximo treino: 42 kg.');
  assert.equal(explica('restpause', {}, [8, 4]), 'Boa! Repete o peso.: Somou 12 de 20 reps. Mesma carga no próximo treino, tenta somar mais.');
  assert.equal(explica('time', {}, [], { minutos: 25, km: 3.2 }), 'Meta batida!: 25 min · 3,2 km. Bateu os 20 min.');
  assert.equal(explica('time', {}, [], { minutos: 12 }), 'Boa! Na próxima, vai até a meta.: 12 de 20 min. No próximo, tenta chegar na meta.');
});
