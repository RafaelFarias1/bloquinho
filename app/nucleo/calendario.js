// Os dias da semana e do mês, para desenhar o calendário.
import { chaveDoDia, dataDaChave, diasEntre } from './datas.js';

/** Os sete dias da semana de agora, de domingo a sábado, sempre ao meio-dia. */
export function semanaDe(agora) {
  const domingo = new Date(agora);
  domingo.setHours(12, 0, 0, 0);
  domingo.setDate(domingo.getDate() - domingo.getDay());
  return Array.from({ length: 7 }, (_, i) => {
    const dia = new Date(domingo);
    dia.setDate(domingo.getDate() + i);
    return dia;
  });
}

/** O domingo que começa a semana, no formato guardado. */
export const domingoDe = (quando) => chaveDoDia(semanaDe(quando)[0]);

export function somaSemanas(domingo, quantas) {
  const dia = dataDaChave(domingo);
  dia.setDate(dia.getDate() + 7 * quantas);
  return chaveDoDia(dia);
}

export const semanasEntre = (de, ate) => diasEntre(dataDaChave(de), dataDaChave(ate)) / 7;

export const mesDe = (chave) => chave.slice(0, 7);

/** mes é '2026-10'. vazios é quantos quadradinhos vêm antes do dia 1. */
export function folhaDoMes(mes) {
  const primeiro = dataDaChave(`${mes}-01`);
  const quantos = new Date(primeiro.getFullYear(), primeiro.getMonth() + 1, 0).getDate();
  const dias = Array.from({ length: quantos }, (_, i) => `${mes}-${String(i + 1).padStart(2, '0')}`);
  return { primeiro, vazios: primeiro.getDay(), dias };
}

export function mudaMes(mes, quantos) {
  const primeiro = dataDaChave(`${mes}-01`);
  return mesDe(chaveDoDia(new Date(primeiro.getFullYear(), primeiro.getMonth() + quantos, 1, 12)));
}
