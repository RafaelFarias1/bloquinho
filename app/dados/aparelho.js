// O que fica guardado no aparelho. Só este arquivo fala com o localStorage.

/** Estes nomes não mudam nunca: mudar apaga a entrada e os treinos da pessoa. */
export const NOMES = {
  antesDaConta: 'bloquinho:v1',
  antesDaContaLevado: 'bloquinho:v1:levado',
  /** Onde a versão anterior guardava a série em andamento, sem dizer de quem era. */
  serieAntiga: 'bloquinho:run',
  entrada: 'bloquinho:auth',
  tema: 'bloquinho:theme',
  avisoDeInstalar: 'bloquinho:install-seen',
  caderno: (conta) => `bloquinho:u:${conta}`,
  nuvem: (conta) => `bloquinho:u:${conta}:nuvem`,
  serie: (conta) => `bloquinho:u:${conta}:run`,
  cuidados: (conta) => `bloquinho:u:${conta}:cuidados`,
  sono: (conta) => `bloquinho:u:${conta}:sono`,
  comida: (conta) => `bloquinho:u:${conta}:comida`,
  habitos: (conta) => `bloquinho:u:${conta}:habitos`,
  /** A dieta e os hábitos que não subiram antes de a pessoa sair da conta. O nome é de quando só a dieta esperava. */
  dieta: (conta) => `bloquinho:u:${conta}:dieta`,
};

export function le(nome) {
  try {
    return localStorage.getItem(nome);
  } catch {
    return null;
  }
}

/** Devolve null se não tem nada ou se o que está guardado não se lê. */
export function leObjeto(nome) {
  try {
    return JSON.parse(le(nome) || 'null');
  } catch {
    return null;
  }
}

/** Diz se conseguiu guardar. */
export function guarda(nome, valor) {
  try {
    localStorage.setItem(nome, typeof valor === 'string' ? valor : JSON.stringify(valor));
    return true;
  } catch {
    return false;
  }
}

export function apaga(nome) {
  try {
    localStorage.removeItem(nome);
  } catch {
    // sem acesso ao aparelho, não tem o que apagar
  }
}

let jaPediu = false;
/** Pede ao navegador para não limpar os dados do app sozinho. */
export function pedeParaNaoLimpar() {
  if (jaPediu) return;
  jaPediu = true;
  globalThis.navigator?.storage?.persist?.().catch(() => {});
}
