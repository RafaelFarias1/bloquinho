// O que se anota fora do treino montado: o motivo de um dia fraco e as outras atividades.
import { chaveDoDia, dataDaChave } from './datas.js';

export const MOTIVOS = [['sono', 'dormi mal'], ['comida', 'comi mal'], ['cansaco', 'cansaço'], ['estresse', 'estresse'], ['dor', 'dor ou lesão'],
  ['doente', 'doente'], ['tempo', 'pouco tempo'], ['cheia', 'academia cheia'], ['vontade', 'sem vontade'], ['outro', 'outro motivo']];
const NOME_DO_MOTIVO = Object.fromEntries(MOTIVOS);
export const nomeDoMotivo = (chave) => NOME_DO_MOTIVO[chave] || chave;

export const ATIVIDADES = ['Corrida', 'Caminhada', 'Bike', 'Natação', 'Jiu-jitsu', 'Futebol', 'Yoga', 'Alongamento'];
export const GOLPES = ['Armlock', 'Triângulo', 'Mata-leão', 'Kimura', 'Americana', 'Guilhotina', 'Omoplata', 'Estrangulamento de gola', 'Chave de pé', 'Raspagem', 'Passagem de guarda', 'Queda', 'Pegada nas costas', 'Montada'];

/** Jiu-jitsu ganha ficha própria: kimono, rolas, golpes que encaixou e o que aprendeu. */
export const ehJiuJitsu = (nome) => /jiu|bjj/i.test(nome || '');

/** Os golpes marcados mais os escritos à mão, separados por vírgula, sem repetir. */
const juntaGolpes = (marcados, escritos) =>
  [...new Set([...marcados, ...escritos.split(',').map((golpe) => golpe.trim()).filter(Boolean)])];

/** A rodada avulsa que vai para o calendário. ficha é o que a pessoa preencheu na folha. */
export function montaAtividade(ficha, id, agora) {
  const name = ficha.atividade.trim();
  const quando = ficha.dia === chaveDoDia(agora) ? agora : dataDaChave(ficha.dia).getTime();
  const details = ehJiuJitsu(name)
    ? { tipo: 'bjj', kimono: Boolean(ficha.kimono), rolas: ficha.rolas, golpes: juntaGolpes(ficha.golpes, ficha.outrosGolpes) }
    : null;
  return { id, kind: 'free', wid: null, name, startedAt: quando, closedAt: quando, minutes: ficha.minutos, note: ficha.nota.trim() || null, details };
}
