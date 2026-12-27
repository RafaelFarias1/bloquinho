import { ehAndroid, ehIphone, escutaInstalacao, jaInstalado, mostraConvite, temConvite } from '../../celular/instalacao.js';
import { estado } from '../../casca/estado.js';
import { conviteJaFoiFechado, marcaConviteFechado } from '../../dados/convite.js';
import { mostraAviso } from '../../pecas/aviso.js';
import { desenha } from './tela.js';

const ESPERA_OFERECER = 900;
let jaOfereceu = false;

const aparelho = () => (ehIphone() ? 'iphone' : ehAndroid() ? 'android' : 'outro');

function mostra(aberto) {
  estado.instalarAberto = aberto;
  document.getElementById('installLayer').innerHTML = aberto
    ? desenha({ aparelho: aparelho(), temConvite: temConvite(), endereco: location.host }) : '';
}

/** Fechou uma vez, o app não oferece mais sozinho. */
function fecha() {
  mostra(false);
  marcaConviteFechado();
}

/** Oferece uma vez, a quem abriu pelo navegador do celular e não está no meio de uma série. */
export function ofereceInstalar() {
  if (jaOfereceu) return;
  jaOfereceu = true;
  if (jaInstalado() || aparelho() === 'outro' || conviteJaFoiFechado() || estado.serie) return;
  setTimeout(() => { if (!estado.serie) mostra(true); }, ESPERA_OFERECER);
}

export function ligaInstalar() {
  escutaInstalacao(
    () => { if (estado.instalarAberto) mostra(true); },
    () => {
      fecha();
      mostraAviso('Pronto! O Bloquinho tá na sua tela.');
    },
  );
}

/** Não é tela nem folha comum: fica por cima do que estiver aberto. */
export const instalar = {
  aoTocar: {
    'abre-instalar'() { mostra(true); },
    'fecha-instalar': fecha,
    async instala() {
      if (!temConvite()) return;
      if (await mostraConvite()) fecha();
      else if (estado.instalarAberto) mostra(true);
    },
  },
};
