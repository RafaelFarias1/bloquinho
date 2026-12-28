// Só o sw.js usa, com importScripts: guarda o app no aparelho e responde com o que está guardado. VERSAO, LETRAS, ARQUIVOS, ehDoAppAntigo e daInternet são de lá.

/** Ou guarda a lista inteira, ou a versão nova não vale e a de antes continua. */
async function guardaTudo() {
  const guardados = await caches.open(VERSAO);
  await guardados.addAll(ARQUIVOS.map((arquivo) => new Request(arquivo, { cache: 'reload' })));
  // Quem vem do app antigo já está vendo esta versão, porque ele busca a página na internet.
  // Só neste caso a troca é na hora. Nas próximas, a versão nova espera o app fechar.
  if ((await caches.keys()).some(ehDoAppAntigo)) await self.skipWaiting();
}

/** Abrir o app em qualquer endereço dele, como /?demo, usa a mesma página. */
async function respondeDoApp(pedido, ehPagina, caminho) {
  const guardados = await caches.open(VERSAO);
  const guardado = await guardados.match(ehPagina && caminho === '/index.html' ? '/' : pedido, { ignoreSearch: ehPagina });
  if (guardado) return guardado;
  try {
    return await daInternet(pedido);
  } catch (semInternet) {
    const pagina = ehPagina && await guardados.match('/');
    if (pagina) return pagina;
    throw semInternet;
  }
}

/** Responde com a letra guardada e busca a de agora por trás. */
async function respondeLetra(evento) {
  const letras = await caches.open(LETRAS), guardada = await letras.match(evento.request);
  const busca = daInternet(evento.request).then(async (resposta) => {
    if (resposta.ok || resposta.type === 'opaque') await letras.put(evento.request, resposta.clone());
    return resposta;
  });
  if (!guardada) return busca;
  evento.waitUntil(busca.catch(() => {}));
  return guardada;
}
