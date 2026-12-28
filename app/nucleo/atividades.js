// O que se anota fora do treino montado: o motivo de um dia fraco e as outras atividades.
import { chaveDoDia, dataDaChave } from './datas.js';
import { distanciaEscrita, unidadeDaDistancia } from './distancia.js';
import { maiuscula } from './palavras.js';

export const MOTIVOS = [['sono', 'dormi mal'], ['comida', 'comi mal'], ['cansaco', 'cansaço'], ['estresse', 'estresse'], ['dor', 'dor ou lesão'],
  ['doente', 'doente'], ['tempo', 'pouco tempo'], ['cheia', 'academia cheia'], ['vontade', 'sem vontade'], ['outro', 'outro motivo']];
const NOME_DO_MOTIVO = Object.fromEntries(MOTIVOS);
export const nomeDoMotivo = (chave) => NOME_DO_MOTIVO[chave] || chave;

/** As nove da tela "Mais", na ordem do desenho: o nome que fica anotado e o que a pessoa toca. O nome não muda: é o das anotações antigas. */
export const ATIVIDADES = [['Corrida', 'Correr'], ['Bike', 'Pedalar'], ['Natação', 'Nadar'], ['Jiu-jitsu', 'Jiu-jitsu'], ['Futebol', 'Futebol'], ['Corda', 'Corda'],
  ['Alongamento', 'Alongar'], ['Dança', 'Dançar'], ['Leitura', 'Ler']];
/** As que "Fiz outra coisa" oferece. */
export const OUTRAS = ['Caminhada', 'Yoga'];
export const ESFORCOS = [['leve', 'Leve'], ['medio', 'Médio'], ['puxado', 'Puxado']];
const NOME_DO_ESFORCO = Object.fromEntries(ESFORCOS);
export const GOLPES = ['Armlock', 'Triângulo', 'Mata-leão', 'Kimura', 'Americana', 'Guilhotina', 'Omoplata', 'Estrangulamento de gola', 'Chave de pé', 'Raspagem', 'Passagem de guarda', 'Queda', 'Pegada nas costas', 'Montada'];

/** Jiu-jitsu ganha ficha própria: kimono, rolas, golpes que encaixou e o que aprendeu. */
export const ehJiuJitsu = (nome) => /jiu|bjj/i.test(nome || '');
export const temEsforco = (nome) => !ehJiuJitsu(nome) && nome.trim().toLowerCase() !== 'leitura';

/** Os golpes marcados mais os escritos à mão, separados por vírgula, sem repetir. */
const juntaGolpes = (marcados, escritos) =>
  [...new Set([...marcados, ...escritos.split(',').map((golpe) => golpe.trim()).filter(Boolean)])];

const MEIA_HORA = 30, HORA_E_MEIA = 90;
const tempoDeComeco = (atividade) => (ehJiuJitsu(atividade) ? HORA_E_MEIA : MEIA_HORA);

/** O que a pessoa preenche. sid é a atividade que ela está corrigindo, ou null se é uma nova. metros e esforco começam vazios. */
export const fichaEmBranco = (dia, atividade = '') => ({
  dia, sid: null, atividade, minutos: tempoDeComeco(atividade), metros: null, esforco: null, nota: '', kimono: true, rolas: 0, golpes: [], outrosGolpes: '',
});

/** A mesma ficha com outra atividade. O tempo só acompanha se a pessoa ainda não mexeu nele. */
export const comOutraAtividade = (ficha, atividade) => {
  const mexeu = ficha.sid || ficha.minutos !== tempoDeComeco(ficha.atividade);
  return { ...ficha, atividade, minutos: mexeu ? ficha.minutos : tempoDeComeco(atividade) };
};

/** A ficha de uma atividade já anotada. Os golpes que não estão na lista voltam para o campo de escrever. */
export function fichaDaAtividade({ id, name, startedAt, minutes, note, details }) {
  const { kimono, rolas, golpes = [], metros = null, esforco = null } = details || {};
  return {
    ...fichaEmBranco(chaveDoDia(startedAt)), sid: id, atividade: name || '', minutos: minutes ?? null, metros, esforco, nota: note || '',
    kimono: kimono !== false, rolas: rolas || 0,
    golpes: golpes.filter((golpe) => GOLPES.includes(golpe)), outrosGolpes: golpes.filter((golpe) => !GOLPES.includes(golpe)).join(', '),
  };
}

/** Só o que esta atividade tem e a pessoa preencheu: { metros, esforco }, um deles ou null. */
function distanciaEEsforco({ metros, esforco }, name) {
  const details = {};
  if (metros && unidadeDaDistancia(name)) details.metros = metros;
  if (esforco && temEsforco(name)) details.esforco = esforco;
  return Object.keys(details).length ? details : null;
}

/** O que a ficha diz de uma atividade. O dia fica de fora: corrigir não muda o dia. */
export function dadosDaFicha(ficha) {
  const name = ficha.atividade.trim();
  const details = ehJiuJitsu(name)
    ? { tipo: 'bjj', kimono: Boolean(ficha.kimono), rolas: ficha.rolas, golpes: juntaGolpes(ficha.golpes, ficha.outrosGolpes) }
    : distanciaEEsforco(ficha, name);
  return { name, minutes: ficha.minutos, note: ficha.nota.trim() || null, details };
}

/** "5,2 km, esforço médio", "Esforço leve" ou vazio. */
export function resumoDaAtividade({ name, details }) {
  const { metros, esforco } = details || {}, unidade = unidadeDaDistancia(name);
  return maiuscula([metros && unidade ? distanciaEscrita(metros, unidade) : '', esforco ? `esforço ${NOME_DO_ESFORCO[esforco].toLowerCase()}` : ''].filter(Boolean).join(', '));
}

/** A rodada avulsa que vai para o calendário. */
export function montaAtividade(ficha, id, agora) {
  const quando = ficha.dia === chaveDoDia(agora) ? agora : dataDaChave(ficha.dia).getTime();
  return { id, kind: 'free', wid: null, startedAt: quando, closedAt: quando, ...dadosDaFicha(ficha) };
}
