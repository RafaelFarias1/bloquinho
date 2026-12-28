// A demonstração conta a mesma história em qualquer dia e hora em que a pessoa abrir.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NOMES, guarda, le, leObjeto } from '../../app/dados/aparelho.js';
import { cuidadosDeExemplo } from '../../app/dados/cuidados-de-exemplo.js';
import { preparaExemplo } from '../../app/dados/demonstracao.js';
import { cadernoDeExemplo } from '../../app/dados/exemplo.js';
import { destaqueDaSemana, separaPorDia } from '../../app/nucleo/assuntos.js';
import { diasDaSemana, domingoDe, somaSemanas } from '../../app/nucleo/calendario.js';
import { caraDoDia } from '../../app/nucleo/cara.js';
import { criaAparelho } from '../apoio/pagina.js';

function aberta(agora) {
  const { agua, comida, sono } = cuidadosDeExemplo(agora);
  return { ...cadernoDeExemplo(agora), cuidados: agua.dias, comidas: comida.comidas, sonos: sono.sonos, marcas: {}, veioTudo: true };
}

test('a semana passada é a do recorde, e hoje não falta nada', () => {
  for (let dia = 18; dia < 25; dia++) {
    for (const hora of [0, 9, 13, 16, 19, 23]) {
      const agora = new Date(2026, 9, dia, hora, 5).getTime(), caderno = aberta(agora);
      const { assunto, dias, recorde } = destaqueDaSemana(separaPorDia(caderno), diasDaSemana(somaSemanas(domingoDe(agora), -1)));
      assert.deepEqual([assunto.id, dias, recorde, caraDoDia(caderno, agora).falta], ['agua', 7, true, ''], `dia ${dia}, às ${hora}`);
    }
  }
});

test('quem já tinha a demonstração aberta ganha as quatro semanas uma vez, sem perder os treinos', () => {
  globalThis.localStorage = criaAparelho();
  const dias = () => Object.keys(leObjeto(NOMES.cuidados('demo')).dias).length;
  guarda(NOMES.caderno('demo'), { workouts: [], logs: [], sessions: [], settings: { seeded: true } });
  const treinos = le(NOMES.caderno('demo'));
  preparaExemplo('?demo');
  assert.ok(dias() > 27);
  assert.equal(le(NOMES.caderno('demo')), treinos);
  guarda(NOMES.cuidados('demo'), { dias: {}, naConta: {}, veioTudo: true });
  preparaExemplo('?demo');
  assert.equal(dias(), 0, 'o que a pessoa mexeu depois fica');
});
