// A cara do Kilo em hoje, no Calendário, é a mesma da tela Hoje, em cada momento do dia.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { aguaDaHistoria, cadernoDaHistoria, comidaDaHistoria, sonoDaHistoria } from '../../app/dados/historias.js';
import { domingoDe } from '../../app/nucleo/calendario.js';
import { desenha as desenhaCalendario } from '../../app/telas/calendario/tela.js';
import { desenha as desenhaHoje } from '../../app/telas/hoje/tela.js';
import { caderno } from '../apoio/caderno.js';

const as = (hora) => new Date(2026, 9, 24, hora, 30).getTime();
const historia = (qual, agora, ajustes = {}) => {
  const meu = cadernoDaHistoria(qual, agora);
  return { ...meu, cuidados: aguaDaHistoria(qual, agora).dias, comidas: comidaDaHistoria(qual, agora).comidas, sonos: sonoDaHistoria(qual, agora).sonos, marcas: {}, veioTudo: true, settings: { ...meu.settings, ...ajustes } };
};
const poses = (pagina) => [...String(pagina).matchAll(/class="kilo ((?:kilo--[\w-]+ ?)+)"/g)].map(([, pose]) => pose).filter((pose) => pose !== 'kilo--cabeca');
function osDois(meu, agora) {
  const mes = String(desenhaCalendario({ caderno: meu, tela: { ver: 'mes' }, agora }));
  return [poses(desenhaHoje({ caderno: meu, chegada: 'pronta', agora }))[0], poses(mes.slice(mes.indexOf('class="do-dia"')))[0]];
}

test('na manhã, com cada cara, depois do treino, com o dia completo e na hora de deitar, é o mesmo', () => {
  const vistos = new Set();
  for (const qual of ['agua-manha', 'agua-metade', 'agua-quase', 'comida-dieta', 'comida-quase', 'sono-noite', 'cara-forte', 'cara-sede', 'cara-fome', 'cara-sono', 'cara-sede-fome', 'cara-tudo']) {
    for (const hora of [9, 15, 22]) {
      const [naHoje, noCalendario] = osDois(historia(qual, as(hora)), as(hora));
      assert.equal(noCalendario, naHoje, `${qual}, às ${hora}`);
      vistos.add(naHoje);
    }
  }
  for (const pose of ['bebe', 'boceja', 'dorme', 'exibe', 'mal kilo--no-limite']) assert.ok(vistos.has(`kilo--${pose}`), pose);
});

test('no dia completo, na semana leve e para quem ainda não montou treino, também', () => {
  const agora = as(15), feito = historia('agua-quase', agora);
  const casos = {
    'kilo--orgulho': { ...feito, cuidados: { '2026-10-24': { agua: { exemplo: 8 } } } },
    'kilo--rede': historia('deload', agora, { deloads: { [domingoDe(agora)]: 'aceitou' }, aguaLigada: { valor: false, quando: 1 } }),
    'kilo--acena': caderno({ workouts: [], cuidados: {}, comidas: {}, sonos: {}, marcas: {} }),
  };
  for (const [pose, meu] of Object.entries(casos)) assert.deepEqual(osDois(meu, agora), [pose, pose]);
});
