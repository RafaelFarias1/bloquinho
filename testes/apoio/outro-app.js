import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

/** Abre outra demonstração num processo só dela, porque cada um abre o app uma vez. hora é "9" ou "23, 50". Devolve o texto da tela ao abrir e depois de cada toque. */
export function noutroApp(busca, hora, toques) {
  const apoio = new URL('pagina.js', import.meta.url).href;
  const codigo = `import { abreApp } from ${JSON.stringify(apoio)};
    const pagina = await abreApp({ busca: ${JSON.stringify(busca)}, agora: new Date(2026, 9, 24, ${hora}).getTime() }), vistos = [pagina.texto];
    for (const [acao, dados] of ${JSON.stringify(toques)}) { await pagina.toca(acao, dados); vistos.push(pagina.texto); }
    console.log(JSON.stringify(vistos)); process.exit(0);`;
  const { stdout, stderr } = spawnSync(process.execPath, ['--input-type=module', '-e', codigo], { cwd: fileURLToPath(new URL('../..', import.meta.url)), encoding: 'utf8' });
  if (!stdout) throw new Error(stderr);
  return JSON.parse(stdout.trim().split('\n').at(-1));
}
