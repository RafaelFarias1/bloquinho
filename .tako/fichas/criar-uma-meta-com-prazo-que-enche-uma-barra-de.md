---
id: "criar-uma-meta-com-prazo-que-enche-uma-barra-de"
repositorio: "bloquinho"
espera: []
versao: 3
risco: { da_para_desfazer: false, mexe_em: [dados] }
tela: { tem: false }
origem: { conversa: 11, mensagens: [1, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23] }
---

# Criar uma meta com prazo que enche uma barra de anilhas

## Problema

- O fogo mostra o ritmo de quem treina, mas não tem ponto de chegada.
- Falta à pessoa um objetivo com data e um jeito de ver quanto já andou, sem perder tudo quando falha uma semana.

## Como deve ficar

- A pessoa escolhe a meta (Ficar forte, Ganhar corpo, Secar ou Ter energia) e o prazo: 1, 2, 3 ou 6 meses, que são 4, 8, 12 ou 26 semanas. Só existe uma meta por vez.
- O plano é só treino: quantos por semana. Começa com o número da tela do fogo. É o mesmo número nos dois lugares: mudou em um, mudou no outro. A escolha da meta só muda o nome e o desenho. Ela não muda o número de treinos.
- Cada semana batida, de domingo a sábado, põe uma anilha na barra. A conta é a mesma do fogo. Semana não batida não põe anilha, e nenhuma sai quando o fogo apaga.
- As anilhas saem dos treinos já anotados, desde o domingo da semana em que a meta foi criada. Se essa semana já estava batida, a primeira anilha entra na hora, sem festa.
- Se a meta foi criada no meio da semana e essa semana acabar sem ser batida, o prazo começa inteiro no domingo seguinte. A primeira semana nunca conta contra a pessoa. Quando a última anilha entra, a tela Meta batida aparece na hora, uma vez só.
- Se o prazo acaba com a barra incompleta, o Kilo mostra quantas anilhas entraram e pergunta, sem bronca, se a pessoa quer continuar até encher ou começar uma meta nova. Quem continua até encher segue sem data e com as anilhas que já tem. Cada semana batida põe mais uma. Quando a barra enche, vem a tela Meta batida normal.
- Dá para mudar o tipo da meta, o prazo e os treinos por semana a qualquer hora. As anilhas e a data de começo ficam, e o prazo novo conta desde esse começo. Ao mudar o prazo, o app só oferece os que ainda não acabaram e que têm mais semanas do que as anilhas já ganhas.
- Dá para encerrar a meta a qualquer hora. A meta e a barra somem e não voltam. Os treinos, o fogo e o número de treinos por semana ficam. Para começar do zero, a pessoa encerra e escolhe outra. Na tela Meta batida, “Continuar com essa” começa uma barra vazia, com a mesma meta, o mesmo prazo e os mesmos treinos por semana.
- Depois de uma meta batida, a semana que encheu a barra antiga não conta de novo. A barra nova começa no domingo seguinte, também para quem toca em “Nova meta”. Se a pessoa só escolher semanas depois, a barra nova conta desde o domingo da semana em que ela escolheu.
- Se a pessoa apaga do histórico um treino que ajudou a ganhar uma anilha, a conta é refeita e a anilha sai. O app avisa antes de apagar. Uma meta já batida continua batida.
- Sem meta, o fogo funciona igual. O app nunca promete resultado nem dá conselho de saúde. A meta fica guardada junto das preferências que o app já guarda. O banco de dados não muda.
- As telas e os movimentos são copiados dos desenhos K-HojeMeta, K-MetaEscolher, K-MetaPlano, K-Meta (no claro, L-Meta), K-MetaAnilha e K-MetaBatida, como explica o docs/desenho/LEIA.md.
- Hoje, sem meta: no alto, entre o nome Kilo e o fogo, aparece “Escolher meta”, no estilo da barra pequena. O toque abre a tela “Qual é a sua meta?”. O botão não pisca nem abre nada sozinho.
- O “5 de 12” mostra as semanas batidas, que são as anilhas na barra. O número é igual na tela Hoje e na tela da meta, e não diminui por causa de uma semana perdida. O fim do prazo aparece só na frase, como “Ficar forte até março”. Quando a meta segue sem data, aparece “até encher a barra”.
- Em “17 de 36 treinos”, o 17 são todos os treinos que valem para o fogo desde o começo da meta, mesmo os de semanas não batidas. O 36 são as semanas do prazo vezes os treinos por semana de agora. Se a pessoa muda os treinos por semana, o total muda junto. Se ela passa do total ou segue sem data, aparece só “38 treinos”.
- Para quem tem meta, a festa da anilha entra no lugar da festa do fogo, com o número de semanas seguidas e o botão “Pôr na barra”. Quem não tem meta continua vendo a festa do fogo. Depois de tocar em “Pôr na barra”, a pessoa vê a tela da meta com a anilha nova. Na última anilha, vê a tela Meta batida.
- A tela Meta batida mostra o exercício de musculação em que o peso mais subiu, em porcentagem, do primeiro ao último treino do período. Mostra também os treinos feitos e o maior fogo do período. Se nenhum peso subiu, a linha do exercício não aparece. O app mostra os números e não diz que foi por causa da meta.
- Se a pessoa sai da tela Meta batida sem escolher, a barra cheia continua na tela Hoje, com “12 de 12”. Tocar nela abre a tela Meta batida de novo. A tela Meta batida ganha um botão discreto, “Encerrar meta”, que pede um segundo toque.
- Prazo acabado com barra incompleta: ao abrir o app, aparece sozinha uma tela com o desenho da tela da meta, o Kilo, a barra e a frase “Você pôs 9 de 12 anilhas!”. Os botões são “Continuar até encher” e “Nova meta”.
- Sair dessa tela sem escolher vale como continuar até encher, e a pergunta não volta. Se o fogo também apagou, a tela do fogo vem antes. Na tela da meta, dentro de “Mudar”, fica o botão discreto “Encerrar meta”. Ele pede um segundo toque para confirmar.

## Desenho da tela

Sem tela.

## Como testar

1. No celular, abra a demonstração sem meta. Veja “Escolher meta” no alto da tela Hoje, entre o nome Kilo e o fogo. Toque, escolha a meta e o prazo, e compare as telas com os desenhos.
2. Abra a demonstração a um treino de ganhar uma anilha e termine o treino. Veja só a festa da anilha. Toque em “Pôr na barra” e veja a tela da meta com a anilha nova.
3. Abra a demonstração a um treino de encher a barra e termine o treino. Toque em “Pôr na barra” e veja a tela Meta batida na hora. Saia sem escolher e veja a barra cheia na tela Hoje.
4. Abra a demonstração com o prazo acabado e a barra incompleta. Veja quantas anilhas entraram e os dois botões. Toque em “Continuar até encher” e veja “até encher a barra” no lugar da data.
5. Na sua conta, crie uma meta e mude o número de treinos por semana. Abra a tela do fogo e veja o mesmo número.
6. Ainda na sua conta, abra a tela da meta, toque em “Mudar” e depois em “Encerrar meta”. Veja o pedido de um segundo toque. Confirme e veja que a barra sumiu, e que os treinos e o fogo continuam.

## Fora do escopo

- Água, comida e sono.
- Temas novos.
- Aviso no celular.
- Lista de metas antigas.

## Risco

- Se a novidade sair do app, as metas somem das telas, mas continuam guardadas na conta de cada pessoa. Elas voltam a aparecer se a novidade voltar. Nenhum treino é apagado, e o fogo segue igual.
- O app passa a guardar na conta de cada pessoa a meta escolhida, como Secar ou Ganhar corpo, o prazo e a data de começo.
- Encerrar a meta apaga de vez a meta e as anilhas da conta da pessoa, tanto em “Mudar” quanto na tela Meta batida. Isso não tem volta. Os treinos anotados continuam guardados.
- Apagar um treino antigo pode tirar uma anilha da barra. O treino apagado não volta.
- Este pedido depende do fogo pronto, porque usa a mesma conta de semanas.
- Dá para desfazer: não.
- Mexe em: dados.

## O que a IA supôs

- O fogo mostra o ritmo de quem treina, mas não tem ponto de chegada.
- Falta à pessoa um objetivo com data e um jeito de ver quanto já andou, sem perder tudo quando falha uma semana.
- A escolha da meta só muda o nome e o desenho. Ela não muda o número de treinos.
- Quando a última anilha entra, a tela Meta batida aparece na hora, uma vez só.
- Quem continua até encher segue sem data e com as anilhas que já tem. Cada semana batida põe mais uma. Quando a barra enche, vem a tela Meta batida normal.
- Ao mudar o prazo, o app só oferece os que ainda não acabaram e que têm mais semanas do que as anilhas já ganhas.
- Na tela Meta batida, “Continuar com essa” começa uma barra vazia, com a mesma meta, o mesmo prazo e os mesmos treinos por semana.
- O “5 de 12” mostra as semanas batidas, que são as anilhas na barra. O número é igual na tela Hoje e na tela da meta, e não diminui por causa de uma semana perdida.
- O fim do prazo aparece só na frase, como “Ficar forte até março”. Quando a meta segue sem data, aparece “até encher a barra”.
- Em “17 de 36 treinos”, o 17 são todos os treinos que valem para o fogo desde o começo da meta, mesmo os de semanas não batidas. O 36 são as semanas do prazo vezes os treinos por semana de agora.
- Se a pessoa muda os treinos por semana, o total muda junto. Se ela passa do total ou segue sem data, aparece só “38 treinos”.
- Para quem tem meta, a festa da anilha entra no lugar da festa do fogo, com o número de semanas seguidas e o botão “Pôr na barra”. Quem não tem meta continua vendo a festa do fogo.
- Depois de tocar em “Pôr na barra”, a pessoa vê a tela da meta com a anilha nova. Na última anilha, vê a tela Meta batida.
- A tela Meta batida mostra o exercício de musculação em que o peso mais subiu, em porcentagem, do primeiro ao último treino do período. Mostra também os treinos feitos e o maior fogo do período.
- Se nenhum peso subiu, a linha do exercício não aparece. O app mostra os números e não diz que foi por causa da meta.
- No celular, abra a demonstração sem meta. Veja “Escolher meta” no alto da tela Hoje, entre o nome Kilo e o fogo. Toque, escolha a meta e o prazo, e compare as telas com os desenhos.
- Abra a demonstração a um treino de ganhar uma anilha e termine o treino. Veja só a festa da anilha. Toque em “Pôr na barra” e veja a tela da meta com a anilha nova.
- Na sua conta, crie uma meta e mude o número de treinos por semana. Abra a tela do fogo e veja o mesmo número.
- Mudar os treinos por semana não tira nem põe anilha das semanas que já passaram. É a regra que já está na ficha do fogo.
- Quando o prazo começa no domingo seguinte, a data mostrada na tela e a contagem dos treinos da meta acompanham esse novo começo.
- Quem toca em “Nova meta” na tela do prazo acabado começa com a barra vazia, contando desde o domingo da semana atual.
- Ao tocar em “Nova meta”, a meta antiga só é trocada quando a pessoa confirma a nova. Se ela desistir no meio, a antiga continua.
- Os números da tela Meta batida ficam como estavam no dia em que a barra encheu, mesmo que a pessoa a abra semanas depois.
- Os quatro endereços de demonstração usam treinos de exemplo e não mexem na conta de ninguém.
