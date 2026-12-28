import { seguraTelaAcesa, soltaTelaAcesa } from '../../celular/tela-acesa.js';
import { estado } from '../../casca/estado.js';
import { vaiPara } from '../../casca/navegacao.js';
import { sonoLigado } from '../../nucleo/hora-de-dormir.js';
import { desenha, tempoDaPausa } from './tela.js';

const UM_MINUTO = 60e3;
let batida = null;

/** Muda só o número. No fim, ou se a pessoa saiu, o relógio para e a tela do celular volta a apagar sozinha. */
function bate() {
  const { nome, ate } = estado.tela, agora = Date.now(), aqui = nome === 'respirar';
  if (aqui) document.getElementById('tempo-da-pausa').textContent = tempoDaPausa(ate, agora);
  if (aqui && agora < ate) {
    if (document.visibilityState === 'visible') seguraTelaAcesa(); // o celular solta a trava quando o app sai da frente
    return;
  }
  clearInterval(batida);
  batida = null;
  if (!estado.serie) soltaTelaAcesa();
}

/** tela.ate é quando a pausa acaba. Nada dela fica anotado. */
export const respirar = {
  nome: 'respirar',
  desenha,
  antes: ({ caderno }) => (sonoLigado(caderno) ? null : { nome: 'hoje' }),
  aoTocar: {
    'respira-antes'() {
      vaiPara({ nome: 'respirar', ate: Date.now() + UM_MINUTO });
      seguraTelaAcesa();
      batida ??= setInterval(bate, 1000);
    },
  },
};
