// Junta o que esta aba mudou com o que outra aba do mesmo aparelho já guardou.
// São três cadernos: o desta aba, o que ela tinha na última vez que guardou ou recebeu, e o que está guardado agora.
// O que difere entre os dois primeiros é o que a pessoa mudou aqui, e isso ganha. No resto vale o guardado.
import { TABELAS, emLinhas, emTexto } from './linhas.js';

const porId = (itens) => new Map(itens.map((item) => [item.id, item]));
const idsDe = (itens = []) => itens.map(({ id }) => id);

/** O texto de cada linha, sem o lugar dela na lista: a ordem se junta à parte. */
function textosDe(caderno) {
  const linhas = emLinhas(caderno);
  return Object.fromEntries(TABELAS.map((tabela) => [tabela, new Map([...linhas[tabela]].map(([id, { position, ...linha }]) => [id, emTexto(linha)]))]));
}

/** Vale a ordem guardada, a não ser que ela tenha mudado aqui. O que só um lado tem entra depois do vizinho de cima. */
function juntaOrdem(daqui, antes, guardada) {
  const emComum = (uma, outra) => uma.filter((id) => outra.includes(id)).join();
  const mudouAqui = emComum(daqui, antes) !== emComum(antes, daqui);
  const [ordem, outra] = mudouAqui ? [[...daqui], guardada] : [[...guardada], daqui];
  outra.forEach((id, i) => {
    if (!ordem.includes(id)) ordem.splice(i ? ordem.indexOf(outra[i - 1]) + 1 : 0, 0, id);
  });
  return ordem;
}

/** De quem vale cada item. Só some o que se sabe que a pessoa apagou: aqui, ou na outra aba, que deixa anotado. */
function fazEscolha(daqui, antes, guardado) {
  const apagados = new Set(guardado.apagados), meus = textosDe(daqui), deAntes = textosDe(antes), guardados = textosDe(guardado);
  const mexiEm = (tabela, id) => meus[tabela].has(id) && meus[tabela].get(id) !== deAntes[tabela].get(id);
  const apagouLa = (tabela, id) => !guardados[tabela].has(id) && apagados.has(id);
  const vale = (tabela, id, { meu, outro }) => {
    if (mexiEm(tabela, id)) return meu;
    if (meus[tabela].has(id)) return outro || (apagouLa(tabela, id) ? null : meu);
    return deAntes[tabela].has(id) ? null : outro;
  };
  const eNovo = (tabela, id) => meus[tabela].has(id) && !deAntes[tabela].has(id);
  return { vale, apagouLa, eNovo, mexiEm };
}

function juntaTreinos(daqui, antes, guardado, { vale, apagouLa, eNovo, mexiEm }) {
  const meus = porId(daqui.workouts), deAntes = porId(antes.workouts), guardados = porId(guardado.workouts);
  /** Mudar o nome, um exercício ou a ordem, ou fazer o treino. */
  const mexiNoTreino = (treino) => mexiEm('workouts', treino.id) || treino.exercises.some(({ id }) => mexiEm('exercises', id))
    || idsDe(treino.exercises).join() !== idsDe(deAntes.get(treino.id)?.exercises).join()
    || daqui.sessions.some(({ id, wid }) => wid === treino.id && eNovo('sessions', id))
    || daqui.logs.some(({ id, wid }) => wid === treino.id && eNovo('exercise_logs', id));

  function juntaTreino(id) {
    const meu = meus.get(id), outro = guardados.get(id);
    if (meu && !outro) return !apagouLa('workouts', id) || mexiNoTreino(meu) ? meu : null; // mexido depois de apagado volta inteiro
    const treino = vale('workouts', id, { meu, outro });
    if (!meu || !treino) return treino;
    const meusExercicios = porId(meu.exercises), outrosExercicios = porId(outro.exercises);
    const exercises = juntaOrdem(idsDe(meu.exercises), idsDe(deAntes.get(id)?.exercises), idsDe(outro.exercises))
      .map((eid) => vale('exercises', eid, { meu: meusExercicios.get(eid), outro: outrosExercicios.get(eid) })).filter(Boolean);
    return { ...treino, exercises };
  }
  return juntaOrdem(idsDe(daqui.workouts), idsDe(antes.workouts), idsDe(guardado.workouts)).map(juntaTreino).filter(Boolean);
}

/** Todo registro que fica leva a rodada dele junto, mesmo que ela tenha sido apagada quando estava vazia. */
function juntaRodadas(daqui, guardado, { vale, apagouLa, eNovo }) {
  const juntaLista = (tabela, meus, outros, escolhe) => [...new Set([...outros.keys(), ...meus.keys()])]
    .map((id) => escolhe(id, { meu: meus.get(id), outro: outros.get(id) })).filter(Boolean);
  const logs = juntaLista('exercise_logs', porId(daqui.logs), porId(guardado.logs), (id, lados) => vale('exercise_logs', id, lados))
    .sort((a, b) => a.ts - b.ts);
  const comRegistro = new Set(logs.map(({ sid }) => sid));
  const sessions = juntaLista('sessions', porId(daqui.sessions), porId(guardado.sessions), (id, lados) => {
    const sumiu = apagouLa('sessions', id) && !eNovo('sessions', id); // fechar sozinha não traz de volta a rodada apagada
    return (sumiu ? null : vale('sessions', id, lados)) || (comRegistro.has(id) ? lados.outro || lados.meu : null);
  });
  return { logs, sessions };
}

const juntaAjustes = (daqui, antes, guardados) => ({
  ...daqui, ...guardados, ...Object.fromEntries(Object.entries(daqui).filter(([nome, valor]) => valor !== antes[nome])),
});

/** guardado.apagados diz o que alguma aba apagou. Devolve um caderno novo e não muda nenhum dos três. */
export function juntaAbas(daqui, antes, guardado) {
  const escolha = fazEscolha(daqui, antes, guardado);
  return {
    workouts: juntaTreinos(daqui, antes, guardado, escolha),
    ...juntaRodadas(daqui, guardado, escolha),
    settings: juntaAjustes(daqui.settings, antes.settings, guardado.settings),
  };
}
