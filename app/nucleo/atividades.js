// O que se anota fora do treino montado: o motivo de um dia fraco e as outras atividades.
import { chaveDoDia, dataDaChave } from './datas.js';

export const MOTIVOS = [['sono', 'dormi mal'], ['comida', 'comi mal'], ['cansaco', 'cansaço'], ['estresse', 'estresse'], ['dor', 'dor ou lesão'],
  ['doente', 'doente'], ['tempo', 'pouco tempo'], ['cheia', 'academia cheia'], ['vontade', 'sem vontade'], ['outro', 'outro motivo']];
const NOME_DO_MOTIVO = Object.fromEntries(MOTIVOS);
export const nomeDoMotivo = (chave) => NOME_DO_MOTIVO[chave] || chave;

export const ATIVIDADES = ['Corrida', 'Jiu-jitsu', 'Bike', 'Natação', 'Futebol', 'Caminhada', 'Yoga', 'Alongamento'];
export const GOLPES = ['Armlock', 'Triângulo', 'Mata-leão', 'Kimura', 'Americana', 'Guilhotina', 'Omoplata', 'Estrangulamento de gola', 'Chave de pé', 'Raspagem', 'Passagem de guarda', 'Queda', 'Pegada nas costas', 'Montada'];

/** Jiu-jitsu ganha ficha própria: kimono, rolas, golpes que encaixou e o que aprendeu. */
export const ehJiuJitsu = (nome) => /jiu|bjj/i.test(nome || '');

/** Os golpes marcados mais os escritos à mão, separados por vírgula, sem repetir. */
const juntaGolpes = (marcados, escritos) =>
  [...new Set([...marcados, ...escritos.split(',').map((golpe) => golpe.trim()).filter(Boolean)])];

export const UMA_HORA = 60;

/** O que a pessoa preenche na folha. sid é a atividade que ela está corrigindo, ou null se é uma nova. */
export const fichaEmBranco = (dia) => ({ dia, sid: null, atividade: '', minutos: UMA_HORA, nota: '', kimono: true, rolas: 0, golpes: [], outrosGolpes: '' });

/** A ficha de uma atividade já anotada. Os golpes que não estão na lista voltam para o campo de escrever. */
export function fichaDaAtividade({ id, name, startedAt, minutes, note, details }) {
  const { kimono, rolas, golpes = [] } = details || {};
  return {
    ...fichaEmBranco(chaveDoDia(startedAt)), sid: id, atividade: name || '', minutos: minutes ?? null, nota: note || '',
    kimono: kimono !== false, rolas: rolas || 0,
    golpes: golpes.filter((golpe) => GOLPES.includes(golpe)), outrosGolpes: golpes.filter((golpe) => !GOLPES.includes(golpe)).join(', '),
  };
}

/** O que a ficha diz de uma atividade. O dia fica de fora: corrigir não muda o dia. */
export function dadosDaFicha(ficha) {
  const name = ficha.atividade.trim();
  const details = ehJiuJitsu(name)
    ? { tipo: 'bjj', kimono: Boolean(ficha.kimono), rolas: ficha.rolas, golpes: juntaGolpes(ficha.golpes, ficha.outrosGolpes) }
    : null;
  return { name, minutes: ficha.minutos, note: ficha.nota.trim() || null, details };
}

/** A rodada avulsa que vai para o calendário. */
export function montaAtividade(ficha, id, agora) {
  const quando = ficha.dia === chaveDoDia(agora) ? agora : dataDaChave(ficha.dia).getTime();
  return { id, kind: 'free', wid: null, startedAt: quando, closedAt: quando, ...dadosDaFicha(ficha) };
}
