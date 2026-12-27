// O que mudou de um registro para o outro.
// Volume = carga × reps somadas. Sem carga, conta só as reps. Nas séries normais cada série tem a própria carga.
// No cardio, o volume são os minutos.
import { numero } from './numeros.js';

const cargasDe = (registro) => (Array.isArray(registro.loads) && registro.loads.length ? registro.loads : null);

export function volume(registro) {
  if (registro.tech === 'time') return +registro.total || 0;
  const cargas = cargasDe(registro);
  if (cargas && registro.reps) return registro.reps.reduce((soma, r, i) => soma + (cargas[i] > 0 ? cargas[i] : 1) * (+r || 0), 0);
  return (registro.load > 0 ? registro.load : 1) * (registro.total || 0);
}

/** Meio por cento para cima ou para baixo ainda é igual. */
export const direcao = (parte) => (parte > 0.005 ? 'up' : parte < -0.005 ? 'down' : 'keep');

export function diferenca(agora, antes) {
  const volumeAgora = volume(agora), volumeAntes = volume(antes);
  return { volumeAgora, volumeAntes, parte: volumeAntes ? (volumeAgora - volumeAntes) / volumeAntes : 0 };
}

/** O peso mais alto que saiu do chão, ou null se foi sem peso. */
export function pesoMaisAlto({ load, loads, reps }) {
  const cargas = cargasDe({ loads })?.filter((_, i) => reps?.[i] > 0) ?? [load], maior = Math.max(0, ...cargas);
  return maior || null;
}

/** A carga de um registro: "40", ou "40–45" quando mudou entre as séries. */
export function textoDaCarga(registro) {
  const cargas = cargasDe(registro);
  if (!cargas) return registro.load != null ? numero(registro.load) : null;
  const anotadas = cargas.filter((carga) => carga != null);
  if (!anotadas.length) return null;
  const menor = Math.min(...anotadas), maior = Math.max(...anotadas);
  return menor === maior ? numero(menor) : `${numero(menor)}–${numero(maior)}`;
}

export function resumoDoRegistro(registro, porSerie = false) {
  if (registro.tech === 'time') return `${numero(registro.total)} min${registro.km ? ` · ${numero(registro.km)} km` : ''}`;
  const kg = textoDaCarga(registro), reps = registro.reps || [];
  const feitas = porSerie && reps.length > 1 ? reps.join('·') : numero(registro.total);
  return `${kg != null ? `${kg} kg · ` : ''}${feitas} reps`;
}
