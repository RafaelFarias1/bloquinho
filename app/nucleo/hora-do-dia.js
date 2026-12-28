// Que horas são no dia da pessoa, em minutos desde a meia-noite: 900 é 15:00.
const UMA_HORA = 60;

/** settings.sempreAs é das demonstrações que abrem no mesmo ponto a qualquer hora. */
export function horaDoDia({ settings }, agora) {
  const data = new Date(agora);
  return settings.sempreAs ?? data.getHours() * UMA_HORA + data.getMinutes();
}

export const jaDeu = (caderno, hora, agora) => horaDoDia(caderno, agora) >= hora * UMA_HORA;
