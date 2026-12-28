// Segura a tela acesa durante a série e a pausa para respirar.
let trava = null, pedindo = false;

export async function seguraTelaAcesa() {
  if (!('wakeLock' in navigator) || trava || pedindo) return;
  pedindo = true;
  try {
    trava = await navigator.wakeLock.request('screen');
    trava.addEventListener('release', () => { trava = null; });
  } catch {
    // com pouca bateria o celular recusa, e o app continua
  } finally {
    pedindo = false;
  }
}

export function soltaTelaAcesa() {
  trava?.release().catch(() => {});
  trava = null;
}
