// O passo 4 de "Como testar": o recado de quem dormiu pouco, o treino até o fim e a fala de depois.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { abreApp } from '../apoio/pagina.js';

test('cansado, ele avisa no cartão, o treino é o mesmo, e no fim ele manda descansar, sem botão grande', async () => {
  const pagina = await abreApp({ busca: '?demo=cara-sono' });
  assert.match(pagina.texto, /Dormi mal\. Tô só o pó\. Peito e ombro Dormiu 5 h\. Se pesar, vai de leve\. Bora!/);
  await pagina.toca('comeca-treino');
  assert.match(pagina.texto, /1 de 5 .*Série 1 de 3/);
  await pagina.tocaComCalma('sai-da-serie');
  for (let i = 0; i < 5; i++) {
    if (!pagina.tem('so-anotar')) await pagina.tocaComCalma('comeca-treino');
    await pagina.tocaComCalma('so-anotar');
    await pagina.tocaComCalma('anota-exercicio');
  }
  await pagina.tocaComCalma('fecha-resultado');
  if (pagina.tem('fecha-festa')) await pagina.tocaComCalma('fecha-festa');
  assert.match(pagina.texto, /Feito, mesmo cansado! Agora descansa\. Peito e ombro .*Ver o resultado Água 4 de 8/);
  assert.match(pagina.html, /kilo--acabado/);
  assert.doesNotMatch(pagina.html, /class="botao/);
});
