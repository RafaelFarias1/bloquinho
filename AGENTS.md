# Kilo: regras para quem mexe no código

App de treino que roda no celular. Português simples no código, nos textos e nos commits. O app se chamava Bloquinho, e o repositório continua com esse nome.

Leia antes de começar:
- [docs/arquitetura.md](docs/arquitetura.md): onde cada coisa mora e quem pode usar quem.
- [docs/desenho/LEIA.md](docs/desenho/LEIA.md): as telas e os movimentos, já prontos para copiar.
- [docs/etapas.md](docs/etapas.md): a ordem da mudança do visual antigo para o Kilo. Faça só a etapa do pedido.

## Regras
1. Código novo entra em `app/`. `js/` e `css/` são o app antigo: só diminuem, até sumir.
2. Nenhum arquivo passa de 300 linhas, nenhuma função passa de 60. Perto disso, divida por assunto.
3. Uma tela nunca usa outra tela. O que duas telas usam vira peça em `app/pecas/`.
4. Conta de treino mora em `app/nucleo/` e tem teste. Primeiro o teste do que o app já faz, depois a mudança.
5. Sem dependência nova e sem etapa de montagem. O navegador abre os arquivos como eles estão.
6. Os nomes guardados no aparelho que começam com `bloquinho:` não mudam nunca. Mudar apaga a entrada e os treinos da pessoa.
7. Nada de arquivo solto na raiz, cópia, sobra ou código comentado. O que deixou de ser usado sai no mesmo trabalho.
8. O texto que a pessoa escreveu só entra na tela por `html` (de `app/pecas/html.js`), que protege contra código escondido.

## Conferir
```bash
node --test "testes/**/*.teste.js"
```
`testes/arquitetura.teste.js` cobra sozinho quase tudo isto. Se ele reclamar, mude o código, nunca o teste. A única linha que sai de lá é a do arquivo antigo que acabou de ser apagado.

Quem revisa confere o que ele não vê: função com mais de 60 linhas, nome confuso, código repetido, sobra.
