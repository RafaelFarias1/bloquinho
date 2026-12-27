// Que aparelho é este e o convite do navegador para instalar o app.
const nome = () => navigator.userAgent || '';

export const ehAndroid = () => /Android/i.test(nome());
export const ehIphone = () => !ehAndroid()
  && (/iPhone|iPad|iPod/i.test(nome()) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
export const jaInstalado = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

let convite = null;
export const temConvite = () => Boolean(convite);

/** O navegador oferece a instalação uma vez. O app guarda a oferta e mostra o próprio botão. */
export function escutaInstalacao(aoOferecer, aoInstalar) {
  window.addEventListener('beforeinstallprompt', (evento) => {
    evento.preventDefault();
    convite = evento;
    aoOferecer();
  });
  window.addEventListener('appinstalled', () => {
    convite = null;
    aoInstalar();
  });
}

/** Mostra o convite do navegador e diz se a pessoa aceitou. */
export async function mostraConvite() {
  const oferta = convite;
  convite = null;
  try {
    oferta.prompt();
    return (await oferta.userChoice)?.outcome === 'accepted';
  } catch {
    return false;
  }
}
