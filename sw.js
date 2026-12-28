// Deixa o app abrir sem internet e na hora, com a versão que já está no aparelho.
// A versão nova é buscada inteira por trás e só entra na próxima vez que a pessoa abrir:
// ninguém fica com metade do app velho e metade do novo, e o app nunca recarrega no meio do treino.
const VERSAO = 'kilo-50725f30';
const LETRAS = 'kilo-letras';

const ARQUIVOS = [
  '/',
  '/manifest.webmanifest',
  '/logo.svg',
  '/icons/icon-192.png',
  '/icons/apple-touch-icon.png',
  '/app/casca/confirma.js',
  '/app/casca/desenho.js',
  '/app/casca/entrada.js',
  '/app/casca/estado.js',
  '/app/casca/navegacao.js',
  '/app/casca/registro.js',
  '/app/casca/tema.js',
  '/app/casca/toque-seguido.js',
  '/app/casca/toques.js',
  '/app/celular/avisos.js',
  '/app/celular/instalacao.js',
  '/app/celular/som.js',
  '/app/celular/tela-acesa.js',
  '/app/celular/versoes-velhas.js',
  '/app/celular/voz.js',
  '/app/dados/aparelho.js',
  '/app/dados/caderno-guardado.js',
  '/app/dados/caderno.js',
  '/app/dados/configuracao.js',
  '/app/dados/conta.js',
  '/app/dados/convite.js',
  '/app/dados/copia.js',
  '/app/dados/cuidados.js',
  '/app/dados/demonstracao.js',
  '/app/dados/erros.js',
  '/app/dados/exemplo.js',
  '/app/dados/fogo.js',
  '/app/dados/historias.js',
  '/app/dados/juncao-das-abas.js',
  '/app/dados/juncao.js',
  '/app/dados/linhas.js',
  '/app/dados/meta-com-prazo.js',
  '/app/dados/novo-id.js',
  '/app/dados/nuvem.js',
  '/app/dados/rascunho.js',
  '/app/dados/rodadas.js',
  '/app/dados/treinos.js',
  '/app/dados/troca-dos-cuidados.js',
  '/app/dados/troca.js',
  '/app/dados/uma-aba-por-vez.js',
  '/app/estilo/base.css',
  '/app/estilo/cores.css',
  '/app/estilo/medidas.css',
  '/app/estilo/movimento.css',
  '/app/estilo/tudo.css',
  '/app/externo/supabase.js',
  '/app/inicio.js',
  '/app/nucleo/agua.js',
  '/app/nucleo/atividades.js',
  '/app/nucleo/calendario.js',
  '/app/nucleo/comparacao.js',
  '/app/nucleo/datas.js',
  '/app/nucleo/deload.js',
  '/app/nucleo/destaque.js',
  '/app/nucleo/dia.js',
  '/app/nucleo/fechamento.js',
  '/app/nucleo/fogo.js',
  '/app/nucleo/historico.js',
  '/app/nucleo/meta-com-prazo.js',
  '/app/nucleo/numeros.js',
  '/app/nucleo/palavras.js',
  '/app/nucleo/plano.js',
  '/app/nucleo/progressao.js',
  '/app/nucleo/progresso.js',
  '/app/nucleo/proxima-vez.js',
  '/app/nucleo/registro.js',
  '/app/nucleo/rodadas.js',
  '/app/nucleo/tecnicas.js',
  '/app/nucleo/treinos.js',
  '/app/nucleo/veredito.js',
  '/app/pecas/abas.css',
  '/app/pecas/abas.js',
  '/app/pecas/aviso.css',
  '/app/pecas/aviso.js',
  '/app/pecas/balao.css',
  '/app/pecas/balao.js',
  '/app/pecas/botoes.css',
  '/app/pecas/botoes.js',
  '/app/pecas/campo.css',
  '/app/pecas/chama.css',
  '/app/pecas/chama.js',
  '/app/pecas/chave.css',
  '/app/pecas/chave.js',
  '/app/pecas/contador.css',
  '/app/pecas/contador.js',
  '/app/pecas/exercicios.css',
  '/app/pecas/feitas.js',
  '/app/pecas/folha-do-kilo.css',
  '/app/pecas/folha-do-kilo.js',
  '/app/pecas/html.js',
  '/app/pecas/icones.js',
  '/app/pecas/kilo/abraca.js',
  '/app/pecas/kilo/acena.js',
  '/app/pecas/kilo/aponta.js',
  '/app/pecas/kilo/barra.js',
  '/app/pecas/kilo/bebe.js',
  '/app/pecas/kilo/boia.js',
  '/app/pecas/kilo/cabeca.js',
  '/app/pecas/kilo/corpo.js',
  '/app/pecas/kilo/descansa.js',
  '/app/pecas/kilo/dia.css',
  '/app/pecas/kilo/dorme.js',
  '/app/pecas/kilo/embala.js',
  '/app/pecas/kilo/espreguica.js',
  '/app/pecas/kilo/exibe.js',
  '/app/pecas/kilo/forja.css',
  '/app/pecas/kilo/forja.js',
  '/app/pecas/kilo/ginga.js',
  '/app/pecas/kilo/joia.js',
  '/app/pecas/kilo/kilo.css',
  '/app/pecas/kilo/metas.css',
  '/app/pecas/kilo/oculos.js',
  '/app/pecas/kilo/orgulho.js',
  '/app/pecas/kilo/pula.js',
  '/app/pecas/kilo/rede.js',
  '/app/pecas/kilo/sede.js',
  '/app/pecas/kilo/temas.css',
  '/app/pecas/kilo/treina.js',
  '/app/pecas/kilo/trota.js',
  '/app/pecas/legenda.css',
  '/app/pecas/legenda.js',
  '/app/pecas/mais-menos.js',
  '/app/pecas/motivo.js',
  '/app/pecas/movimento.js',
  '/app/pecas/opcao.js',
  '/app/pecas/papeis.css',
  '/app/pecas/papeis.js',
  '/app/pecas/plano-curto.js',
  '/app/pecas/quanto.js',
  '/app/pecas/quem.js',
  '/app/pecas/tela.css',
  '/app/pecas/temas.js',
  '/app/pecas/topo.js',
  '/app/pecas/treinar-agora.js',
  '/app/pecas/treinos-da-semana.css',
  '/app/pecas/treinos-da-semana.js',
  '/app/pecas/troca.js',
  '/app/telas/agua/acoes.js',
  '/app/telas/agua/tela.css',
  '/app/telas/agua/tela.js',
  '/app/telas/atividade/acoes.js',
  '/app/telas/atividade/tela.css',
  '/app/telas/atividade/tela.js',
  '/app/telas/calendario/acoes.js',
  '/app/telas/calendario/cartao.js',
  '/app/telas/calendario/tela.css',
  '/app/telas/calendario/tela.js',
  '/app/telas/conta/acoes.js',
  '/app/telas/conta/tela.css',
  '/app/telas/conta/tela.js',
  '/app/telas/cuidados/acoes.js',
  '/app/telas/cuidados/tela.css',
  '/app/telas/cuidados/tela.js',
  '/app/telas/deload/acoes.js',
  '/app/telas/deload/tela.css',
  '/app/telas/deload/tela.js',
  '/app/telas/editar/aberto.js',
  '/app/telas/editar/acoes.js',
  '/app/telas/editar/setas.js',
  '/app/telas/editar/tela.css',
  '/app/telas/editar/tela.js',
  '/app/telas/entrar/acoes.js',
  '/app/telas/entrar/campos.js',
  '/app/telas/entrar/tela.css',
  '/app/telas/entrar/tela.js',
  '/app/telas/festa/acoes.js',
  '/app/telas/festa/tela.css',
  '/app/telas/festa/tela.js',
  '/app/telas/fim/acoes.js',
  '/app/telas/fim/cargas.js',
  '/app/telas/fim/confete.js',
  '/app/telas/fim/series.js',
  '/app/telas/fim/tela.css',
  '/app/telas/fim/tela.js',
  '/app/telas/fogo/acoes.js',
  '/app/telas/fogo/tela.css',
  '/app/telas/fogo/tela.js',
  '/app/telas/historico/acoes.js',
  '/app/telas/historico/grafico.js',
  '/app/telas/historico/registro.js',
  '/app/telas/historico/tela.css',
  '/app/telas/historico/tela.js',
  '/app/telas/hoje/acoes.js',
  '/app/telas/hoje/feito.js',
  '/app/telas/hoje/fileira.js',
  '/app/telas/hoje/outros-treinos.js',
  '/app/telas/hoje/primeiro-dia.js',
  '/app/telas/hoje/semana.js',
  '/app/telas/hoje/tela.css',
  '/app/telas/hoje/tela.js',
  '/app/telas/instalar/acoes.js',
  '/app/telas/instalar/tela.css',
  '/app/telas/instalar/tela.js',
  '/app/telas/meta-batida/acoes.js',
  '/app/telas/meta-batida/tela.css',
  '/app/telas/meta-batida/tela.js',
  '/app/telas/meta-escolher/acoes.js',
  '/app/telas/meta-escolher/tela.css',
  '/app/telas/meta-escolher/tela.js',
  '/app/telas/meta-plano/acoes.js',
  '/app/telas/meta-plano/tela.css',
  '/app/telas/meta-plano/tela.js',
  '/app/telas/meta/acoes.js',
  '/app/telas/meta/prazo.js',
  '/app/telas/meta/tela.css',
  '/app/telas/meta/tela.js',
  '/app/telas/motivo/acoes.js',
  '/app/telas/motivo/tela.js',
  '/app/telas/serie/acoes.js',
  '/app/telas/serie/andamento.js',
  '/app/telas/serie/anel.js',
  '/app/telas/serie/anota.js',
  '/app/telas/serie/carga.js',
  '/app/telas/serie/descanso.js',
  '/app/telas/serie/falhou.js',
  '/app/telas/serie/fazendo.js',
  '/app/telas/serie/feito.js',
  '/app/telas/serie/folhas.js',
  '/app/telas/serie/preparo.js',
  '/app/telas/serie/reps.js',
  '/app/telas/serie/tela.css',
  '/app/telas/serie/tela.js',
  '/app/telas/tecnicas/acoes.js',
  '/app/telas/tecnicas/tela.css',
  '/app/telas/tecnicas/tela.js',
  '/app/telas/temas/acoes.js',
  '/app/telas/temas/tela.css',
  '/app/telas/temas/tela.js',
  '/app/telas/treino/acoes.js',
  '/app/telas/treino/tela.css',
  '/app/telas/treino/tela.js',
];

const ehLetra = (endereco) => ['fonts.googleapis.com', 'fonts.gstatic.com'].includes(new URL(endereco).host);
const ehDoAppAntigo = (nome) => nome.startsWith('bloquinho-');

importScripts('/app/celular/versoes-velhas.js');

self.addEventListener('install', (evento) => evento.waitUntil(guardaTudo()));
self.addEventListener('activate', (evento) => evento.waitUntil(tiraOVelho()));
self.addEventListener('fetch', (evento) => {
  const { request } = evento;
  if (request.method !== 'GET') return;
  const { origin, pathname } = new URL(request.url);
  if (ehLetra(request.url)) evento.respondWith(respondeLetra(evento));
  else if (origin === self.location.origin) evento.respondWith(respondeDoApp(request, request.mode === 'navigate', pathname));
  // a conta (Supabase) fica em outro endereço e nunca passa por aqui
});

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
    return await fetch(pedido);
  } catch (semInternet) {
    const pagina = ehPagina && await guardados.match('/');
    if (pagina) return pagina;
    throw semInternet;
  }
}

/** Responde com a letra guardada e busca a de agora por trás. */
async function respondeLetra(evento) {
  const letras = await caches.open(LETRAS), guardada = await letras.match(evento.request);
  const busca = fetch(evento.request).then(async (resposta) => {
    if (resposta.ok || resposta.type === 'opaque') await letras.put(evento.request, resposta.clone());
    return resposta;
  });
  if (!guardada) return busca;
  evento.waitUntil(busca.catch(() => {}));
  return guardada;
}
