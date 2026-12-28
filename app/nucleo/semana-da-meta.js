// A semana de quem tem uma meta com prazo, de domingo a sábado: os treinos, a água, a dieta e o sono. As anilhas e o fogo só olham os treinos.
import { assuntosLigados, separaPorDia } from './assuntos.js';
import { diasDaSemana, domingoDe } from './calendario.js';
import { diasDeDieta, segueDieta } from './dieta.js';
import { fogoDe } from './fogo.js';

const TODO_DIA = 7;

/** Uma linha para cada assunto ligado: [{ id, nome, feitos, meta }]. Os treinos são os do fogo, e nos outros conta o dia que encheu no Calendário. Quem passa da meta vê o que fez. */
export function semanaDaMeta(caderno, agora) {
  const separado = separaPorDia(caderno), semana = diasDaSemana(domingoDe(agora)), { treinos, meta } = fogoDe(caderno, agora);
  return assuntosLigados(caderno).map(({ id, nome, encheu }) => {
    if (id === 'treino') return { id, nome, feitos: treinos, meta };
    const feitos = semana.filter((dia) => encheu(separado, dia)).length;
    if (id === 'comida') return { id, nome: segueDieta(caderno) ? 'Dieta' : nome, feitos, meta: diasDeDieta(caderno) };
    return { id, nome, feitos, meta: TODO_DIA };
  });
}
