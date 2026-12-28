---
id: "anotar-as-refeicoes-do-dia-com-ou-sem-dieta"
repositorio: "bloquinho"
espera: []
versao: 3
risco: { da_para_desfazer: false, mexe_em: [dados] }
tela: { tem: false }
origem: { conversa: 15, mensagens: [1, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23] }
---

# Anotar as refeições do dia, com ou sem dieta

## Problema

- Quem usa o app ainda não tem a ajuda do Kilo com a comida.
- Quem já segue uma dieta não tem onde colocar a sua lista e marcar o que comeu.

## Como deve ficar

- Este pedido só começa depois do da água e do sono. A dieta fica junto das preferências que o app já guarda, e as refeições, na tabela dos cuidados do dia, que vem com a água. O banco não muda.
- A pessoa anota 4 refeições por dia: Café, Almoço, Lanche e Janta. A Comida começa ligada para todos. Quem não quiser desliga na tela Cuidados, e nada do que anotou é apagado.
- Quem não tem dieta diz como foi a refeição: Caprichei, Normal, Besteira ou "Não comi". Essa escolha é obrigatória. Marcar o que teve no prato é opcional.
- Quem segue uma dieta monta a dela, com os alimentos e a quantidade. Na hora de comer, vê a lista já marcada e só desmarca o que não comeu, ou diz que comeu outra coisa. Refeição vazia na dieta é anotada pelo jeito sem dieta e conta no dia. Basta um alimento para guardar.
- Em "Além dele", ficam anotados os alimentos marcados e a outra coisa. Em "No lugar dele", fica só a outra coisa, e nenhum alimento da lista conta como comido.
- A dieta nova vale na hora para toda refeição sem anotação, de hoje e de ontem. O que já foi anotado fica com a lista daquele momento. Quem para de seguir a dieta não perde a lista.
- Dá para trocar ou apagar as refeições de hoje e de ontem. A resposta antiga não fica guardada. Dias mais antigos não mudam.
- O "Dia completo" também pede as 4 refeições anotadas, com qualquer resposta. O Sono também passa a contar: basta uma noite anotada no dia, com qualquer número de horas. O que está desligado não conta.
- O app não conta caloria, não julga e não recomenda dieta. O Kilo nunca dá bronca, conselho nem nota. A comida não mexe no foguinho nem na meta.
- Funciona sem internet e em duas abas, sem perder anotação. O que muda em aparelhos diferentes se junta por refeição, no dia e na dieta. Se a mesma refeição mudou nos dois, vale a última, e a mais antiga some.
- Se a pessoa sai da conta com refeições ou dieta que não subiram, elas ficam no aparelho, separadas para aquela conta. Outra conta não vê. Quando a mesma pessoa entra de novo ali, elas voltam e sobem.
- O app ganha três endereços de demonstração, com dados de exemplo: sem dieta e com nada anotado, com dieta e 2 de 4 anotadas, e o dia a uma refeição de ficar completo.
- As telas e os movimentos copiam os desenhos de docs/desenho/telas, como explica o docs/desenho/LEIA.md: K-Comida, K-ComidaFeita, K-DietaInicio, K-DietaMontar, K-DietaPor, K-DietaDia, K-ComidaDieta e K-ComidaOutra. Funcionam nos quatro temas.
- A Comida aparece na fileira de cuidados da tela Hoje e na tela Cuidados, do mesmo jeito que a água. Desligada, não aparece na fileira. O cartão grande da tela Hoje continua com o treino.
- Na primeira vez que a pessoa abre a Comida, aparece "Você já segue uma dieta?". Quem toca em "Não tenho, só vou anotar" vai direto para anotar e não vê a pergunta de novo. Se mudar de ideia, usa o botão "Já sigo uma dieta".
- A tela sem dieta abre sem nada marcado. Ela tem Caprichei, Normal, Besteira e o quarto botão, "Não comi". Com "Não comi" marcado, "No prato teve" some.
- Ao colar um texto na dieta, o app separa um alimento por linha. A pessoa confere antes de guardar. A tela "Sua dieta" ganha um botão "Parar de seguir". "Já sigo uma dieta" traz a lista de volta como estava.
- Tocar numa refeição já anotada abre a resposta para mudar ou deixar sem anotar. Um botão "Ontem", como o da água, abre o dia anterior.
- Com proteína no prato, o Kilo diz "Teve proteína! Barriga feliz.", como no desenho. Em Besteira, Doce, "Não comi" ou comida fora da dieta, ele diz só algo leve, como "Anotado!" ou "Acontece!".
- O "Dia completo" segue o desenho K-DiaCompleto: "Treino, água, comida e sono." A frase só cita o que está ligado.

## Desenho da tela

Sem tela.

## Como testar

1. Abra a demonstração sem dieta e toque em "Não tenho, só vou anotar". Veja a tela sem nada marcado. Anote o almoço com Caprichei e Proteína e veja a fala "Teve proteína! Barriga feliz.". Anote o lanche com "Não comi" e veja "No prato teve" sumir.
2. Abra a demonstração com dieta e 2 de 4 anotadas. Abra uma refeição sem anotação e veja a lista já marcada. Desmarque um alimento, toque em "Comi outra coisa", escreva algo e escolha "Além dele". Anote e veja que ficaram os marcados e a outra coisa.
3. Abra a demonstração a uma refeição de ficar completo e anote a que falta com "Besteira". Na tela Hoje, veja o "Dia completo", com a frase citando só o que está ligado.
4. Na sua conta, cole uma dieta com um alimento por linha. Veja cada linha virar um alimento, confira e guarde. Anote o café, mude a lista do café e veja que o café anotado não mudou. Toque em "Parar de seguir" e depois em "Já sigo uma dieta". Veja a lista voltar como estava.
5. Na sua conta, fique sem internet, abra duas abas e anote o café numa e o almoço na outra. Volte a internet e veja as duas refeições nas duas abas. Depois anote a mesma refeição de dois jeitos e veja valer a última.
6. Na sua conta, toque em "Ontem" e troque uma refeição. Desligue a Comida na tela Cuidados e veja que ela sumiu da tela Hoje. Ligue de novo e veja tudo como estava. Passe pelos quatro temas e veja as telas da comida em cada um.

## Fora do escopo

- A tela Hoje com "Hora do almoço" e o botão "Comi!", do desenho K-DiaFome.
- Aviso no celular.
- Foto do prato.
- Mudar o número ou o nome das refeições.
- Dieta diferente para cada dia da semana.
- Abrir a comida de dias mais antigos que ontem. Eles continuam guardados na conta, mas ainda sem tela para ver.
- Contar caloria e recomendar dieta.

## Risco

- Dá para tirar a Comida das telas sem apagar nada. As refeições e as dietas continuam na conta de cada pessoa. Se a Comida voltar, tudo aparece como estava.
- A resposta que a pessoa troca ou apaga não fica guardada e não volta.
- Quando a mesma refeição, do dia ou da dieta, muda em dois lugares, a versão mais antiga some. Se o app errar qual é a última, some a errada.
- As refeições e a dieta que não subiram ficam no aparelho depois de sair da conta. Se a separação por conta falhar, outra pessoa pode ver.
- Mudar a dieta não pode mexer no que já foi anotado.
- Dá para desfazer: não.
- Mexe em: dados.

## O que a IA supôs

- Em "Além dele", ficam anotados os alimentos marcados e a outra coisa. Em "No lugar dele", fica só a outra coisa, e nenhum alimento da lista conta como comido.
- O app ganha três endereços de demonstração, com dados de exemplo: sem dieta e com nada anotado, com dieta e 2 de 4 anotadas, e o dia a uma refeição de ficar completo.
- Na primeira vez que a pessoa abre a Comida, aparece "Você já segue uma dieta?". Quem toca em "Não tenho, só vou anotar" vai direto para anotar e não vê a pergunta de novo. Se mudar de ideia, usa o botão "Já sigo uma dieta".
- A tela sem dieta abre sem nada marcado. Ela tem Caprichei, Normal, Besteira e o quarto botão, "Não comi". Com "Não comi" marcado, "No prato teve" some.
- A tela "Sua dieta" ganha um botão "Parar de seguir". "Já sigo uma dieta" traz a lista de volta como estava.
- Com proteína no prato, o Kilo diz "Teve proteína! Barriga feliz.", como no desenho. Em Besteira, Doce, "Não comi" ou comida fora da dieta, ele diz só algo leve, como "Anotado!" ou "Acontece!".
- Abra a demonstração sem dieta e toque em "Não tenho, só vou anotar". Veja a tela sem nada marcado. Anote o almoço com Caprichei e Proteína e veja a fala "Teve proteína! Barriga feliz.". Anote o lanche com "Não comi" e veja "No prato teve" sumir.
- A tela Hoje com "Hora do almoço" e o botão "Comi!", do desenho K-DiaFome.
- Aviso no celular.
- Foto do prato.
- Mudar o número ou o nome das refeições.
- Dieta diferente para cada dia da semana.
- Abrir a comida de dias mais antigos que ontem. Eles continuam guardados na conta, mas ainda sem tela para ver.
- "A última" é decidida pela hora do aparelho em que a pessoa anotou. Um aparelho com a hora errada pode fazer valer a anotação errada.
- O dia da comida vira à meia-noite do celular, como o da água.
- Se o treino foi feito e falta uma refeição ou a noite de sono, fica a tela de treino feito. Se a pessoa apaga uma refeição, o "Dia completo" sai até ela anotar de novo.
- O "Dia completo" continua pedindo um treino da lista feito no dia e, com a Água ligada, a meta de copos, como na ficha da água.
- A pergunta da dieta, depois de respondida, não volta em nenhum aparelho daquela conta. Quem toca em "Voltar" sem responder vê a pergunta de novo.
- Na dieta colada, o que vem depois da primeira vírgula é a quantidade. Linha sem vírgula vira só o nome do alimento, e linha vazia é ignorada.
- Pôr alimentos numa refeição soma aos que já estão nela. Cada alimento pode ser tirado da lista antes de guardar.
- Em "Comi outra coisa", é preciso escrever algo para anotar.
- A refeição vazia da dieta também mostra o botão "Não comi".
- Se o prato teve Proteína e também Doce, ou se a resposta foi Besteira, o Kilo usa a fala leve, e não a da proteína.
- Para quem segue a dieta, o Kilo diz uma fala leve, como "Anotado! Falta o lanche.", do desenho.
- Parar de seguir a dieta não muda as refeições já anotadas. As que faltam passam para o jeito sem dieta.
- A tela de ontem da comida mostra o título "Comida de ontem", e o botão "Hoje" volta.
- A chave que liga a Comida sobe para a conta e vale em todos os aparelhos. Se dois mudarem, vale a última mudança.
- Refeições e dieta que não subiram não fazem aparecer o aviso ao sair da conta, porque ficam guardadas no aparelho.
- Os desenhos da comida só existem nas cores do tema Floresta. Nos outros três temas, o app usa as cores que o LEIA.md e os outros desenhos já definem.
- As demonstrações não mexem na conta de ninguém.
