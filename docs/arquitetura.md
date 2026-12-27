# Como o Kilo é organizado

## As pastas
```
index.html, sw.js, manifest.webmanifest, logo.svg, vercel.json   só o que o navegador e a Vercel pedem na raiz
app/
  inicio.js      liga as partes e abre a primeira tela
  nucleo/        as regras do treino: só contas. Sem tela, sem internet, sem relógio escondido
  dados/         o que o app guarda: no aparelho, na conta e a troca entre os dois
  celular/       som, voz, tela acesa e pôr na tela de início
  pecas/         o que mais de uma tela usa: botão, cartão, balão, folha de baixo, abas
    kilo/        o personagem: o corpo, uma pose por arquivo e os movimentos
  casca/         troca de tela, toques e desenho na página
  telas/         uma pasta por tela
  estilo/        cores, letras e movimentos
  externo/       código de fora, sem mudança (supabase)
docs/            este plano e o desenho
testes/          repete as pastas de app/
icons/  supabase/
```

## Quem pode usar quem
| Pasta | Pode usar |
|---|---|
| `nucleo` | só `nucleo` |
| `dados` | `nucleo`, `externo` |
| `celular` | `nucleo` |
| `pecas` | `nucleo` |
| `casca` | `nucleo`, `dados`, `celular`, `pecas` |
| `telas/uma` | tudo acima e a própria pasta. Nunca outra tela |
| `inicio.js` | tudo |

A seta vai sempre de cima para baixo, e nunca em círculo. Por isso dá para trocar o visual sem tocar nas contas, ou trocar onde os dados ficam sem tocar nas telas.

## Uma tela por dentro
```
app/telas/descanso/
  tela.js      desenha(estado) devolve o HTML. Só olha e desenha, não muda nada
  acoes.js     o que cada toque faz
  tela.css     só o que é desta tela
```
`desenha` recebe tudo de que precisa, então o teste roda sem navegador: chama a função e confere o texto.

## Pôr uma tela nova
1. Crie a pasta em `app/telas/` com os três arquivos.
2. Escreva a linha dela em `app/inicio.js` e a do estilo em `app/estilo/tudo.css`.
3. Escreva o teste em `testes/telas/`.

Nenhuma outra tela muda. Se precisou mexer em outra, a parte em comum devia ser uma peça.

## Cores, letras e movimentos
- Cor escrita em número só em `app/estilo/cores.css`. No resto, use o nome: `var(--botao)`. É assim que claro e escuro funcionam sem repetir nada.
- Os movimentos ficam em `app/estilo/movimento.css`, vindos de `docs/desenho/movimento.css`. Lá as cores estão em número: aqui viram nome.

## Dados
- Só `app/dados/aparelho.js` fala com o `localStorage`. Só `app/dados/nuvem.js` fala com o Supabase.
- As telas mudam os dados por funções com nome de ação, como `anotaExercicio` e `encerraTreino`. Nunca mexem direto no que está guardado.
- Nomes que não podem mudar: `bloquinho:v1`, `bloquinho:v1:levado`, `bloquinho:run`, `bloquinho:auth`, `bloquinho:theme`, `bloquinho:install-seen`, `bloquinho:u:<conta>`, `bloquinho:u:<conta>:nuvem` e `bloquinho:u:<conta>:run`.
- A série em andamento fica em `bloquinho:u:<conta>:run`, uma por conta. `bloquinho:run` é onde a versão anterior guardava: o app só lê e passa para a conta que tem o exercício.
- `bloquinho:u:<conta>:nuvem` é a cópia do que a conta confirmou, e só é guardada depois do caderno. O que está nela e falta no caderno a pessoa apagou. Se o selo dela não confere, o app não sabe, e o treino fica na conta.

## Sem internet e versão nova
`sw.js` guarda a lista inteira de arquivos de `app/` de uma vez. Assim ninguém fica com metade do app velho e metade do novo. Não use `?v=` nos endereços.
- A lista tem um endereço por linha, em aspas simples: `'/app/inicio.js',`.
- A versão se escreve `const VERSAO = 'kilo-xxxxxxxx';` e sai do conteúdo dos arquivos. O teste acusa a que está velha e diz a certa.

## O tema antes da primeira pintura
Claro ou escuro se decide num script curto dentro do `index.html`, para a tela não piscar. É o único lugar fora de `app/dados/aparelho.js` que lê o que está guardado.
