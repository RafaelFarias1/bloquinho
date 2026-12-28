// O passo 3 de "Como testar", até a tela Hoje: a refeição que falta completa o dia, e sem ela o dia volta.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { abreApp } from '../apoio/pagina.js';

test('com "Besteira" o dia fica completo. Se a pessoa apaga a refeição, volta a tela de treino feito', async () => {
  const pagina = await abreApp({ busca: '?demo=comida-quase' });
  await pagina.toca('abre-comida');
  await pagina.toca('abre-refeicao', { v: 'janta' });
  await pagina.toca('como-foi', { v: 'besteira' });
  await pagina.toca('anota-refeicao');
  await pagina.tocaComCalma('volta-para-hoje');
  assert.match(pagina.texto, /Fechou tudo! Que orgulho! Dia completo Treino, água e comida\. Ver a semana Água 8 de 8 Comida 4 de 4 Mais/);
  await pagina.toca('abre-comida');
  await pagina.toca('abre-refeicao', { v: 'janta' });
  await pagina.toca('deixa-sem-anotar');
  await pagina.toca('deixa-sem-anotar');
  await pagina.tocaComCalma('volta-para-hoje');
  assert.match(pagina.texto, /Feito! Agora descansa\. .*Comida 3 de 4/);
});
