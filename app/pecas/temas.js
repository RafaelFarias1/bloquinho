// Os quatro temas do app, com o valor guardado e o nome que a pessoa lê.

/** light e dark são os nomes guardados desde a primeira versão, por isso não mudam. */
export const TEMAS = [['dark', 'Floresta'], ['light', 'Menta'], ['noite', 'Noite'], ['ceu', 'Céu']];

/** Fora dos quatro, quem escolhe é o celular: Floresta no escuro e Menta no claro. */
export const nomeDoTema = (tema) => TEMAS.find(([valor]) => valor === tema)?.[1] ?? 'Junto com o celular';
