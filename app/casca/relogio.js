// O que muda com a hora, com o app aberto: a hora de deitar chega, a de acordar passa, a cara do Kilo muda e a tela Sono diz que horas são.
import { desenhaSemAtropelar } from './desenho.js';
import { estado } from './estado.js';

const UM_MINUTO = 60e3, COM_HORA = ['hoje', 'calendario', 'sono', 'dormindo'];

/** Redesenha a cada virada de minuto. A folha aberta não muda, e quem está escrevendo não é atropelado. */
export function ligaRelogioDaTela() {
  setTimeout(() => {
    if (document.visibilityState === 'visible' && COM_HORA.includes(estado.tela.nome)) desenhaSemAtropelar();
    ligaRelogioDaTela();
  }, UM_MINUTO - (Date.now() % UM_MINUTO));
}
