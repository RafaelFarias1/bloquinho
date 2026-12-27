# Do Bloquinho ao Kilo, em quatro etapas

Cada etapa é um pedido. O app funciona inteiro no fim de cada uma, e ninguém perde treino. Este arquivo sai do repositório na etapa 4.

## 1. Arrumar a casa
O app fica igual para quem usa. Muda só por dentro.
- Escrever os testes do que o app faz hoje: técnicas, subir ou baixar o peso, comparação com o treino anterior, calendário, faixa de reps e o que é guardado.
- Dividir `js/app.js` nas pastas de `app/`, seguindo a tabela.
- Passar `css/` para `app/estilo/`, `app/pecas/` e as pastas das telas.
- Trocar `sw.js` para o jeito descrito em `arquitetura.md`.
- Criar `.vercelignore` com `docs`, `testes`, `supabase`, `.tako` e os `.md`.
- No fim, `js/` e `css/` não existem mais.

| Hoje, em `js/app.js` | Vai para |
|---|---|
| Técnicas; Progressão de carga; Progresso; Rodadas de treino | `app/nucleo/` |
| Utilidades | `app/nucleo/` (contas e datas) e `app/pecas/html.js` (texto seguro) |
| Estado e persistência; Conta: entrar, sair e sincronizar; `cloud.js`, `config.js`, `demo.js` | `app/dados/` |
| Som, voz e tela acesa; Instalar na tela do celular | `app/celular/` |
| Telas e folhas de baixo | uma pasta cada em `app/telas/` |
| Render e navegação; Ações | `app/casca/`, e cada ação na tela dela |
| `js/vendor/supabase.js` | `app/externo/` |

## 2. O Kilo e o treino
O personagem, as peças novas, as cores claras e escuras, os movimentos e as telas do treino: Hoje, Primeiro dia, Lista do treino, Série, Descanso, Falhei antes, Exercício feito, Fim, Dia fraco, O que rolou e Depois do treino.

## 3. As outras telas
Calendário, Outra atividade, Jiu-jitsu, Histórico, Editar, Conta, Técnicas, Entrar, Esqueci a senha e Pôr na tela do celular.

## 4. Nome, ícone e limpeza
- Kilo no título, no ícone, na tela de início e em todos os textos.
- `README.md` novo e curto.
- As cores do `manifest.webmanifest`, que ainda são as da capa do caderno, mudam junto com o ícone.
- Sai o que sobrou do caderno: `DESIGN.md`, `PRODUCT.md` e este arquivo.
