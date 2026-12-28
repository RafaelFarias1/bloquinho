// Compara uma rodada com as anteriores do mesmo treino, exercício por exercício.
import { diferenca, direcao } from './progresso.js';
import { ehAvulsa, ehRodadaLeve, estaCompleta, registrosDaRodada, rodadasDoTreino, ultimosPorExercicio } from './rodadas.js';
import { ehLeve } from './tecnicas.js';
import { treinoDe } from './treinos.js';

const soma = (linhas, campo) => linhas.reduce((total, linha) => total + linha.mudou[campo], 0);

/** Devolve null se a rodada não tem nada anotado. parte é null se não há com o que comparar ou se o treino foi leve. */
export function comparaRodada(caderno, treino, rodada) {
  const registros = rodada ? registrosDaRodada(caderno, rodada.id) : [];
  if (!registros.length) return null;
  const normais = caderno.logs.filter((registro) => !ehLeve(registro));
  const anteriores = rodadasDoTreino({ ...caderno, logs: normais }, treino.id).filter((outra) => outra.id !== rodada.id && outra.startedAt < rodada.startedAt);
  const ids = new Set(anteriores.map((outra) => outra.id));
  const linhas = ultimosPorExercicio(registros).map((agora) => {
    const antes = ehLeve(agora) ? undefined : normais.filter((registro) => registro.eid === agora.eid && ids.has(registro.sid)).at(-1);
    return { agora, antes, mudou: antes ? diferenca(agora, antes) : null };
  });
  const comparadas = linhas.filter((linha) => linha.antes);
  // minutos de cardio não somam com kg × reps: com musculação na rodada, o cardio fica de fora do percentual
  const musculacao = comparadas.filter((linha) => linha.agora.tech !== 'time' && linha.antes.tech !== 'time');
  const base = musculacao.length ? musculacao : comparadas;
  const volumeAgora = soma(base, 'volumeAgora'), volumeAntes = soma(base, 'volumeAntes');
  return {
    linhas,
    comparadas: comparadas.length,
    quandoAntes: anteriores.at(-1)?.startedAt ?? null,
    parte: volumeAntes && !registros.some(ehLeve) ? (volumeAgora - volumeAntes) / volumeAntes : null,
  };
}

/** Treino pela metade ou com volume menor que o anterior. O leve nunca fica abaixo. */
export function ficouAbaixo(caderno, treino, rodada) {
  if (ehRodadaLeve(caderno, rodada.id)) return false;
  if (!estaCompleta(caderno, treino, rodada)) return true;
  const comparacao = comparaRodada(caderno, treino, rodada);
  return Boolean(comparacao && comparacao.parte != null && direcao(comparacao.parte) === 'down');
}

/** A cor da rodada no calendário: up, keep, down ou free. */
export function resultadoDe(caderno, rodada) {
  if (ehAvulsa(rodada)) return 'free';
  if (ehRodadaLeve(caderno, rodada.id)) return 'keep';
  if (rodada.below) return 'down';
  const treino = treinoDe(caderno, rodada.wid), comparacao = treino ? comparaRodada(caderno, treino, rodada) : null;
  return comparacao && comparacao.parte != null ? direcao(comparacao.parte) : 'keep';
}

/** A cor do dia: a do último treino ou, se o dia só tem outras atividades, a delas. null se não tem nada. */
export function resultadoDoDia(caderno, rodadas) {
  const daVez = rodadas.filter((rodada) => !ehAvulsa(rodada)).at(-1) || rodadas.at(-1);
  return daVez ? resultadoDe(caderno, daVez) : null;
}
