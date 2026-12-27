---
id: "acertar-o-toque-duplo-o-recado-e-o-botao-do"
repositorio: "bloquinho"
espera: []
versao: 4
risco: { da_para_desfazer: true, mexe_em: [] }
tela: { tem: false }
origem: { conversa: 7, mensagens: [1, 3, 4, 5, 6, 7, 8, 10, 12] }
---

# Acertar o toque duplo, o recado e o botão do primeiro dia

## Problema

- Quem toca duas vezes seguidas em Anotar abre, sem querer, Falhei antes ou Só anotar do próximo exercício.
- O recado "Anotado" cobre o nome do próximo exercício por uns 3 segundos.
- No primeiro dia, o botão Montar meu treino nasce meio escondido atrás da barra de baixo.

## Como deve ficar

- O segundo toque seguido em Anotar não faz nada, nem no próximo exercício nem no fim do treino.
- A espera é a mesma que o app já usa: 0,4 segundo.
- O recado "Anotado" não tapa mais o nome do exercício nem os botões.
- O recado "Anotado" aparece em cima do desenho do Kilo, abaixo do nome do exercício. Se houver um balão de fala, o recado fica abaixo dele.
- Se a pessoa não tocar em nada, o recado cobre parte do Kilo por uns 3 segundos e some, como hoje.
- O recado some assim que outra tela ou janela abre. O exercício continua anotado do mesmo jeito.
- O botão Montar meu treino aparece inteiro num celular de 390 por 844, também no iPhone com o app aberto pelo ícone.
- O Kilo encolhe só na tela do primeiro dia. Textos, cartões e botões ficam do mesmo tamanho.
- O botão Ver o treino de exemplo continua logo abaixo de Montar meu treino. É preciso rolar a tela para ver.
- Não há tela nova. O desenho é o que já está em docs/desenho.
- O visual e o jeito de guardar os treinos não mudam.
- Cada acerto ganha um teste que falha sem ele. Para o recado e o botão, o teste faz a conta das medidas.

## Desenho da tela

Sem tela.

## Como testar

1. No meio do treino, toque duas vezes seguidas em Anotar. Veja o próximo exercício abrir, sem abrir Falhei antes nem Só anotar.
2. No último exercício, toque duas vezes seguidas em Anotar. Veja o resultado do treino continuar aberto.
3. Anote um exercício e não toque em mais nada. Veja o recado em cima do Kilo, com o nome e os botões livres, e veja ele sumir em uns 3 segundos.
4. Anote um exercício e, com o recado ainda na tela, abra outra tela ou janela. Veja o recado sumir na hora e o exercício continuar anotado.
5. Abra o primeiro dia numa conta sem treino, num celular de 390 por 844. Veja o botão Montar meu treino inteiro, sem rolar a tela.
6. Num iPhone de 390 por 844, abra o primeiro dia pelo ícone do app. Veja o botão Montar meu treino inteiro também ali.

## Fora do escopo

- Mudar o lugar dos outros recados. Só muda o que aparece ao anotar um exercício.
- Criar tela nova, mudar o visual ou mudar o jeito de guardar.
- Encolher textos, cartões ou botões do primeiro dia.
- Garantir o botão inteiro sem rolar dentro do navegador, com a barra de endereço aparecendo.

## Risco

- Dentro do navegador, com a barra de endereço aparecendo, ainda pode ser preciso rolar para ver o botão.
- O teste só faz a conta das medidas. Por isso a conferência no celular, no fim, é necessária.
- Dá para desfazer: sim.
- Mexe em: nada de dinheiro, dados ou acesso.

## O que a IA supôs

- A espera é a mesma que o app já usa: 0,4 segundo.
- O recado "Anotado" aparece em cima do desenho do Kilo, abaixo do nome do exercício.
- Se houver um balão de fala, o recado fica abaixo dele.
- O Kilo encolhe só na tela do primeiro dia. Textos, cartões e botões ficam do mesmo tamanho.
- O botão Ver o treino de exemplo continua logo abaixo de Montar meu treino. É preciso rolar a tela para ver.
- No último exercício, toque duas vezes seguidas em Anotar. Veja o resultado do treino continuar aberto.
- Num iPhone de 390 por 844, abra o primeiro dia pelo ícone do app. Veja o botão Montar meu treino inteiro também ali.
- Mudar o lugar dos outros recados. Só muda o que aparece ao anotar um exercício.
- Encolher textos, cartões ou botões do primeiro dia.
- Garantir o botão inteiro sem rolar dentro do navegador, com a barra de endereço aparecendo.
- Dentro do navegador, com a barra de endereço aparecendo, ainda pode ser preciso rolar para ver o botão.
- O teste só faz a conta das medidas. Por isso a conferência no celular, no fim, é necessária.
- Dá para desfazer voltando à versão anterior do app, sem perder treinos. Isso veio da leitura do código, não da conversa.
- Um toque de propósito em Falhei antes, Só anotar ou Fechar o treino volta a funcionar normalmente depois de 0,4 segundo.
- No iPhone com o app aberto pelo ícone, o Kilo do primeiro dia pode ficar com pouco mais da metade do tamanho de hoje.
