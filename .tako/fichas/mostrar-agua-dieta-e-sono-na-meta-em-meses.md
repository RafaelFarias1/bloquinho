---
id: "mostrar-agua-dieta-e-sono-na-meta-em-meses"
repositorio: "bloquinho"
espera: []
versao: 4
risco: { da_para_desfazer: false, mexe_em: [dados] }
tela: { tem: false }
origem: { conversa: 19, mensagens: [1, 3, 4, 5, 6, 7, 8, 10, 11, 12, 14] }
---

# Mostrar água, dieta e sono na meta em meses

## Problema

- A meta em meses mostra só os treinos. Quem tem uma meta não vê ali como foi a semana de água, dieta e sono.

## Como deve ficar

- O plano passa a ter quatro linhas: treinar, água por dia, seguir a dieta e dormir. A tela da meta mostra a semana de treinos, água, dieta e sono.
- A água por dia e as horas de sono são os mesmos números das telas da água e do sono, com os mesmos limites. Mudar num lugar muda no outro.
- O número novo de água ou de sono vale de hoje em diante. Os dias passados ficam com o que valia neles.
- O dia conta como cheio pela mesma regra do Calendário novo: todos os copos da meta, todas as horas da meta e pelo menos 3 das 4 refeições boas.
- Os dias da dieta começam em 5 e vão de 1 a 7. O número novo vale já para a semana atual.
- Quando a meta acaba ou é trocada, o número de dias da dieta fica guardado e aparece no próximo plano.
- Os números do plano valem na hora do toque, mesmo se a pessoa sair sem apertar Fechado!. Esse botão só cria a meta ou guarda a mudança do tipo e do prazo.
- As anilhas, a barra, o foguinho, a semana completa e a festa da meta batida continuam saindo só dos treinos.
- Só Água, Comida e Sono podem ser desligados nos cuidados. A linha do que estiver desligado sai do plano e da tela da meta. Ao ligar de novo, volta como estava.
- O Treino fica sempre ligado e sem chave. A meta em meses não some nunca.
- Quem já tem uma meta continua com ela, sem perder nada e sem refazer o plano. Funciona sem internet e em duas abas abertas.
- Este é o último pedido, e tudo o que vinha antes já está pronto. O teste ja-usa.teste.js do Calendário espera "Às 12:00" e só passa no fuso do servidor: conserte o teste para passar em qualquer fuso, sem mudar o app.
- O plano copia o desenho e o movimento de K-MetaPlanoDia, e a tela da meta copia os de K-MetaDia, como explica o docs/desenho/LEIA.md.
- No plano, cada uma das quatro linhas tem os botões de menos e mais. Treinar e dieta são em dias por semana, e dormir é em horas.
- Saem do plano as linhas do total de treinos, das anilhas e do deload. Os botões Meta e prazo e Encerrar meta ficam no plano, só para quem está mudando uma meta que já tem.
- Fica no plano o aviso de que o número novo de treinos começa no domingo. A tela da meta mostra a semana de cada um, como 2 de 3 treinos, 4 de 7 água, 3 de 5 dieta e 5 de 7 sono.
- Se a pessoa passar do número de dias da dieta, a tela mostra o que ela fez, como 6 de 5.
- Sai da tela da meta a parte Até agora, 17 de 36 treinos. Ficam a contagem de semanas, as anilhas e o aviso de que a barra começa no domingo.
- Quem segue uma dieta vê Seguir a dieta no plano e Dieta na tela da meta. Quem não segue vê Comer bem no plano e Comida na tela da meta, com a mesma regra.
- O botão grande continua sendo o do treino. As telas funcionam nos quatro temas. Em celular de 320 de largura, nada quebra nem encosta na borda.

## Desenho da tela

Sem tela.

## Como testar

1. No celular, abra a demonstração nova da meta. Veja as linhas de treinos, água, dieta e sono com os números da semana, sem a parte Até agora.
2. Abra o plano e veja as quatro linhas com menos e mais, os botões Meta e prazo e Encerrar meta, e nenhuma linha de total de treinos, anilhas ou deload.
3. Mude a água e as horas de sono no plano e saia sem apertar Fechado!. Abra as telas da água e do sono e veja os mesmos números novos.
4. Mude os dias da dieta no plano e volte para a tela da meta. Veja o número novo valendo já nesta semana, e as anilhas iguais.
5. Desligue a Água nos cuidados e veja a linha dela sumir do plano e da tela da meta. Ligue de novo e veja a linha voltar como estava.
6. Escolha não seguir uma dieta. Veja Comer bem no plano e Comida na tela da meta.

## Fora do escopo

- Hábitos na meta.
- Avisos no celular.
- Prêmio ou festa por água, dieta e sono.
- Qualquer mudança na tela Hoje e no Calendário.
- Mudança no banco, o lugar onde o app guarda os dados. O número de dias da dieta fica nas preferências que já existem.

## Risco

- Dá para voltar à versão anterior do app sem perder treinos, meta, água, comida nem sono.
- Se o app voltar à versão anterior, as metas de água e de sono mudadas no plano continuam com o número novo.
- O pedido guarda um número novo na conta da pessoa, o de dias da dieta, e muda as metas de água e de sono pelo plano. Nada é apagado.
- A semana de água, comida e sono aparece na tela da meta só para a própria pessoa.
- O pedido não mexe em dinheiro nem em quem pode entrar.
- Dá para desfazer: não.
- Mexe em: dados.

## O que a IA supôs

- O número de dias da dieta é guardado ao lado da meta nas preferências, e não dentro dela. Hoje, encerrar a meta apaga tudo o que está dentro dela.
- Quem já tem uma meta e nunca escolheu os dias da dieta começa com 5.
- O número de treinos continua indo de 1 a 7. Se a semana já foi batida, aumentar só vale no domingo seguinte, como hoje.
- A semana de água, dieta e sono começa no domingo, como a dos treinos.
- O desenho dos cuidados mostra uma chave no Treino. Vale o que o dono disse: o Treino fica sem chave.
- As telas de prazo acabado e de meta batida continuam como estão.
- A demonstração nova abre sem conta e começa sempre do mesmo ponto. Dentro dela dá para abrir as telas da água, do sono e dos cuidados e trocar a escolha de seguir uma dieta.
