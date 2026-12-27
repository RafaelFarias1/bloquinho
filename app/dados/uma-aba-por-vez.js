// Duas abas não falam com a conta ao mesmo tempo: uma poderia desfazer lá o que a outra acabou de subir.

/** Faz o trabalho na vez desta aba. Se a vez não chega na espera, ou se o navegador não sabe fazer fila, faz assim mesmo. */
export async function naVez(conta, espera, trabalho) {
  const fila = globalThis.navigator?.locks;
  if (!fila) return trabalho();
  const desiste = new AbortController(), relogio = setTimeout(() => desiste.abort(), espera);
  let comecou = false;
  const naMinhaVez = () => {
    comecou = true;
    clearTimeout(relogio);
    return trabalho();
  };
  try {
    return await fila.request(`bloquinho:troca:${conta}`, { signal: desiste.signal }, naMinhaVez);
  } catch (erro) {
    if (comecou) throw erro;
    clearTimeout(relogio);
    return trabalho();
  }
}
