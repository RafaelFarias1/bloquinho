// Segura a tela acesa durante a série.
let trava = null;

export async function seguraTelaAcesa() {
  if (!('wakeLock' in navigator) || trava) return;
  try {
    trava = await navigator.wakeLock.request('screen');
    trava.addEventListener('release', () => { trava = null; });
  } catch {
    // com pouca bateria o celular recusa, e o app continua
  }
}

export function soltaTelaAcesa() {
  trava?.release().catch(() => {});
  trava = null;
}
