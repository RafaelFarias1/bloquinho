// O círculo com a cor e o ícone do treino, da água, da comida, do sono ou dos hábitos.
import { html } from './html.js';
import { ICONE } from './icones.js';

const ICONES = { treino: ICONE.treino, agua: ICONE.gota, comida: ICONE.comida, sono: ICONE.lua, habitos: ICONE.livro };

export const corDoCuidado = (qual) => html`<em class="cor-do-cuidado cor-do-cuidado--${qual}">${ICONES[qual]}</em>`;
