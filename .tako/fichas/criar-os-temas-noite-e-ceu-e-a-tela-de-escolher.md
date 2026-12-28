---
id: "criar-os-temas-noite-e-ceu-e-a-tela-de-escolher"
repositorio: "bloquinho"
espera: []
versao: 3
risco: { da_para_desfazer: true, mexe_em: [] }
tela: { tem: false }
origem: { conversa: 12, mensagens: [1, 3, 4, 5, 6, 7, 8, 9] }
---

# Criar os temas Noite e Céu e a tela de escolher

## Problema

- Quem usa o app quer mais opções de cor. Faltam o Noite, roxo, e o Céu, azul claro.

## Como deve ficar

- O app passa a ter quatro temas: Floresta, Menta, Noite e Céu.
- O escuro de hoje passa a se chamar Floresta e o claro passa a se chamar Menta. Quem já escolheu continua com o mesmo.
- "Mudar junto com o celular" continua existindo e usa Floresta e Menta.
- Todas as telas e todos os avisos funcionam nos quatro temas, com letra fácil de ler.
- O app abre direto na cor certa, sem piscar outra antes. Isso vale a partir do momento em que o app aparece.
- Na Conta, embaixo do título "Cores", um botão largo entra no lugar dos três de hoje. Ele mostra o nome do tema em uso, como "Noite", e a setinha dos outros botões.
- Com a chave "Mudar junto com o celular" ligada, o botão da Conta mostra "Junto com o celular".
- O botão abre a tela de escolher o tema, como no desenho K-Temas.
- Tocar num tema já pinta a tela para a pessoa ver.
- "Usar este" guarda a escolha. Sair sem usar volta para o tema de antes.
- Ligar a chave já mostra Floresta ou Menta, conforme o celular. Tocar em qualquer tema desliga a chave.
- Nada fica guardado até tocar em "Usar este", nem a chave.
- Hoje, série e descanso seguem os desenhos de Noite e de Céu, com as cores da tabela do LEIA.md.
- No fim do treino, o número grande da porcentagem fica amarelo no Noite e azul escuro no Céu.
- Os desenhos estão em docs/desenho/telas: K-Temas, N-Hoje, N-Serie, N-Descanso, C-Hoje, C-Serie e C-Descanso. O docs/desenho/LEIA.md tem as cores de cada tema e explica como copiar.

## Desenho da tela

Sem tela.

## Como testar

1. No celular, abra a tela de temas pela Conta, toque nos quatro e saia sem usar. Cada toque pinta a tela, e na saída a cor de antes volta.
2. Escolha o Noite, toque em "Usar este", feche e abra o app. Ele já abre roxo, sem piscar outra cor, e o botão da Conta mostra "Noite".
3. Repita com o Céu. O app já abre azul claro, e o botão da Conta mostra "Céu".
4. No Noite e depois no Céu, passe por Hoje, série, descanso, fim do treino, calendário e avisos. Tudo aparece nas cores do tema, com letra fácil de ler.
5. Ligue a chave "Mudar junto com o celular" e toque em "Usar este". O botão da Conta mostra "Junto com o celular".
6. Com a chave em uso, mude o celular de claro para escuro. O app passa de Menta para Floresta.

## Fora do escopo

- Trocar a cor do ícone e da tela rápida que alguns celulares mostram antes de abrir o app. Elas continuam verdes para todos.
- Outros temas além dos quatro.
- Outras mudanças de desenho.
- Mudar o banco de dados.

## Risco

- Se algo der errado, basta voltar para a versão anterior do app. Não precisa de mais nada.
- Nessa volta, quem escolheu Noite ou Céu passa a ver claro ou escuro, conforme o celular, sem perder nenhum treino.
- Dá para desfazer: sim.
- Mexe em: nada de dinheiro, dados ou acesso.

## O que a IA supôs

- Na Conta, embaixo do título "Cores", um botão largo entra no lugar dos três de hoje. Ele mostra o nome do tema em uso, como "Noite", e a setinha dos outros botões.
- Com a chave "Mudar junto com o celular" ligada, o botão da Conta mostra "Junto com o celular".
- Ligar a chave já mostra Floresta ou Menta, conforme o celular. Tocar em qualquer tema desliga a chave.
- Nada fica guardado até tocar em "Usar este", nem a chave.
- No fim do treino, o número grande da porcentagem fica amarelo no Noite e azul escuro no Céu.
- Ligue a chave "Mudar junto com o celular" e toque em "Usar este". O botão da Conta mostra "Junto com o celular".
- Trocar a cor do ícone e da tela rápida que alguns celulares mostram antes de abrir o app. Elas continuam verdes para todos.
- Outros temas além dos quatro.
- Outras mudanças de desenho.
- Se algo der errado, basta voltar para a versão anterior do app. Não precisa de mais nada.
- Nessa volta, quem escolheu Noite ou Céu passa a ver claro ou escuro, conforme o celular, sem perder nenhum treino.
- Desligar a chave tocando nela mesma não troca a cor. Fica marcado o tema que está na tela, Floresta ou Menta, e ele só é guardado em "Usar este". É assim no desenho.
- Tocar em "Usar este" guarda e volta para a Conta, como no desenho.
- O Kilo aparece com um jeito diferente em cada tema, como os óculos escuros no Noite, só na tela de temas. É assim no desenho.
- O tema escolhido continua indo junto com a conta e aparece nos outros aparelhos da pessoa, como já acontece hoje.
- A tela de entrar abre na última cor usada naquele aparelho, como já acontece hoje.
- O número da porcentagem no fim do treino continua como é hoje no Floresta e no Menta.
