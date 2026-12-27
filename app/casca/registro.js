// As telas e as folhas que o app tem, com o que cada toque faz. Quem registra é app/inicio.js.
const telas = new Map(), folhas = new Map();
const respostas = { toque: new Map(), escrita: new Map(), mudanca: new Map(), envio: new Map() };

/** O que cada nome de toque, campo e formulário faz. Um nome tem uma resposta só no app inteiro. */
export function registraRespostas({ aoTocar = {}, aoEscrever = {}, aoMudar = {}, aoEnviar = {} }) {
  const novas = { toque: aoTocar, escrita: aoEscrever, mudanca: aoMudar, envio: aoEnviar };
  for (const [quando, funcoes] of Object.entries(novas)) {
    for (const [nome, funcao] of Object.entries(funcoes)) {
      if (respostas[quando].has(nome)) throw new Error(`Duas telas respondem a ${nome}`);
      respostas[quando].set(nome, funcao);
    }
  }
}

/**
 * tela: { nome, desenha(estado), aoTocar, aoEscrever, aoMudar, aoEnviar } e, se precisar:
 * antes(estado), que arruma o que falta ou devolve outra tela para abrir no lugar;
 * depois(), que roda com a tela já na página; kilo, se ela já tem o visual novo;
 * momento(estado), um texto que muda quando a tela troca de assunto e os movimentos de entrada rodam de novo;
 * folha(estado), a folha de baixo que faz parte da própria tela.
 */
export function registraTela(tela) {
  telas.set(tela.nome, tela);
  registraRespostas(tela);
}

/** folha: { nome, desenha(estado), abre(dados) } e vale(estado), que diz se ela ainda tem o que mostrar. */
export function registraFolha(folha) {
  folhas.set(folha.nome, folha);
  registraRespostas(folha);
}

export const telaDe = (nome) => telas.get(nome);
export const folhaDe = (nome) => folhas.get(nome);
export const respostaDe = (quando, nome) => respostas[quando].get(nome);
