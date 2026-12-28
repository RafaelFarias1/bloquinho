// Ao sair da conta, os ajustes saem do aparelho. O que a pessoa escreveu, a dieta e os hábitos, espera ela voltar se ainda não subiu.
// Os outros se perdem, e por isso o app avisa antes.
const ESPERAM = ['dieta', 'segueDieta', 'habitos', 'habitosLigados'];

export const osQueEsperam = (ajustes) => Object.fromEntries(ESPERAM.map((nome) => [nome, ajustes[nome]]));
/** seeded muda junto com qualquer escolha, também com as que esperam. */
export const osQueSePerdem = (ajustes) => Object.fromEntries(Object.entries(ajustes).filter(([nome]) => nome !== 'seeded' && !ESPERAM.includes(nome)));
