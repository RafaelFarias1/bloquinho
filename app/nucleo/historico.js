// O que o histórico de um exercício mostra: um ponto por treino e quanto o peso subiu.
import { diasEntre } from './datas.js';
import { pesoMaisAlto } from './progresso.js';
import { ehLeve } from './tecnicas.js';

const NO_GRAFICO = 10;

/** Os registros separados por treino, na ordem. O mesmo exercício pode ter sido anotado duas vezes num treino só. */
export function separaPorTreino(registros) {
  const treinos = new Map();
  for (const registro of registros) treinos.set(registro.sid, [...(treinos.get(registro.sid) || []), registro]);
  return [...treinos.values()];
}

/** O valor de cada treino, com o resultado do último registro dele. */
function pontos(treinos, valorDe) {
  return treinos.map((feitos) => {
    const { ts, verdict } = feitos.at(-1);
    return { ts, valor: valorDe(feitos), resultado: verdict || 'keep' };
  });
}

/**
 * Os últimos dez treinos: { medida, pontos }. medida é peso, reps ou minutos.
 * No peso, o treino em que a pessoa não anotou carga fica de fora. Musculação e cardio não se misturam, e o treino leve não entra.
 */
export function pontosDoGrafico(registros, cardio) {
  const treinos = separaPorTreino(registros.filter((registro) => (registro.tech === 'time') === cardio && !ehLeve(registro)));
  const totais = () => pontos(treinos, (feitos) => feitos.at(-1).total || 0).slice(-NO_GRAFICO);
  if (cardio) return { medida: 'minutos', pontos: totais() };
  const pesos = pontos(treinos, (feitos) => Math.max(...feitos.map((registro) => pesoMaisAlto(registro) || 0))).filter(({ valor }) => valor);
  return pesos.length > 1 ? { medida: 'peso', pontos: pesos.slice(-NO_GRAFICO) } : { medida: 'reps', pontos: totais() };
}

/** Quantos quilos o peso subiu do primeiro para o último ponto, e em quantos dias. null se não subiu ou se não é peso. */
export function quantoSubiu({ medida, pontos: doGrafico }) {
  const [primeiro] = doGrafico, ultimo = doGrafico.at(-1);
  if (medida !== 'peso' || ultimo.valor <= primeiro.valor) return null;
  return { quilos: ultimo.valor - primeiro.valor, dias: diasEntre(primeiro.ts, ultimo.ts) };
}
