// Só o sw.js usa, com importScripts: tira do aparelho as versões velhas do app. VERSAO, LETRAS, ehLetra e ehDoAppAntigo são de lá.
async function tiraOVelho() {
  const velhos = (await caches.keys()).filter((nome) => ![VERSAO, LETRAS].includes(nome));
  for (const nome of velhos.filter(ehDoAppAntigo)) await levaAsLetras(nome);
  await Promise.all(velhos.map((nome) => caches.delete(nome)));
}

/** As letras já baixadas pelo app antigo continuam valendo sem internet. */
async function levaAsLetras(nome) {
  const antigo = await caches.open(nome), letras = await caches.open(LETRAS);
  for (const pedido of await antigo.keys()) {
    if (ehLetra(pedido.url)) await letras.put(pedido, await antigo.match(pedido));
  }
}
