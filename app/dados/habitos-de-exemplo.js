// O hábito da demonstração, criado há quatro semanas e feito em alguns dias de cada uma. Vale todo dia, para aparecer na tela Hoje em qualquer dia que a pessoa abrir.
import { diasDaSemana, domingoDe, somaSemanas } from '../nucleo/calendario.js';
import { chaveDoDia } from '../nucleo/datas.js';
import { DIAS_POR_EXTENSO, marca, montaHabito } from '../nucleo/habitos.js';

const ID = 'ler-de-exemplo', SEMANAS = 4, QUATRO_SEMANAS = SEMANAS * 7 * 864e5;
/** Segunda, quarta e sexta. */
const FEITOS = [1, 3, 5];

export const ajustesDosHabitos = (agora) =>
  ({ habitos: { [ID]: montaHabito({ nome: 'Ler 10 páginas', cara: 'ler', dias: DIAS_POR_EXTENSO.map((_, dia) => dia) }, agora - QUATRO_SEMANAS) } });

/** As marcas, como o aparelho guarda: veja habitos.js. Hoje fica por marcar. */
export function marcasDeExemplo(agora) {
  const hoje = chaveDoDia(agora), semanas = Array.from({ length: SEMANAS }, (_, atras) => diasDaSemana(somaSemanas(domingoDe(agora), -atras)));
  return { marcas: Object.fromEntries(semanas.flatMap((semana) => FEITOS.map((dia) => semana[dia])).filter((dia) => dia < hoje).map((dia) => [dia, { [ID]: marca(null, true, agora) }])), naConta: {} };
}
