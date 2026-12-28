---
id: "mostrar-a-semana-e-o-mes-com-tudo-junto-no"
repositorio: "bloquinho"
espera: []
versao: 4
risco: { da_para_desfazer: false, mexe_em: [dados] }
tela: { tem: false }
origem: { conversa: 18, mensagens: [1, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 18, 19, 20, 21, 23, 24, 26] }
---

# Mostrar a semana e o mês com tudo junto no Calendário

## Problema

- Quem usa o app não consegue ver a semana e o mês com treino, água, comida, sono e hábitos juntos.

## Como deve ficar

- O Calendário ganha Semana e Mês. Este pedido faz só o Calendário, e a meta vem depois. Este trabalho só começa depois da água, do sono, da comida, das outras atividades com os hábitos e da cara do Kilo.
- A água enche com todos os copos da meta, e o sono com todas as horas da meta. Faltou um pouco, a parte fica apagada. Vale a meta que a pessoa tinha naquele dia.
- A comida enche quando pelo menos 3 das 4 refeições foram boas. Sem dieta, boa é Caprichei ou Normal. Com dieta, boa é comer tudo da lista, mesmo comendo outra coisa além dela.
- O Dia completo não muda: ele continua pedindo só o que foi anotado, com qualquer resposta. Outra atividade, como corrida ou jiu-jitsu, enche a parte do treino. Ela continua sem contar para as anilhas, a barra, o foguinho e os treinos da semana na meta.
- O Kilo só mostra falta do que foi anotado e ficou abaixo. O que não foi anotado não muda a cara. Sem nada anotado, ele fica com a cara tranquila de sempre.
- Num dia passado, o Kilo só aparece com fome quando 2 ou mais refeições anotadas não foram boas. Hoje, cada parte fica apagada até encher, e o Kilo faz a mesma cara que as outras telas mostram naquela hora.
- O que estiver desligado em K-Cuidados some do anel, da semana e dos filtros, também nos dias passados. A cara do Kilo ignora esse assunto. Nada é apagado: ao ligar de novo, tudo volta.
- Apagar um hábito tira também as marcas dele, e ele some de todas as semanas, também das passadas. O hábito pausado continua nas semanas em que valia e some das semanas em que ficou pausado.
- Mudar os dias de um hábito vale de hoje em diante. As semanas passadas ficam com os dias que valiam nelas.
- Continua dando para abrir um treino antigo, corrigir, apagar, anotar uma atividade num dia passado e ver as outras atividades. O Calendário funciona sem internet, em duas abas abertas e nos quatro temas. Hoje o aparelho só guarda os últimos dias de água, comida, sono e hábitos: o Calendário precisa de tudo, desde o primeiro dia anotado, também num aparelho novo.
- As telas copiam o desenho e o movimento de K-Semana (também N-Semana e C-Semana) e K-Mes, como explica o docs/desenho/LEIA.md.
- A aba Calendário abre na Semana. Pela aba ou por Ver a semana, nenhum dia vem aberto. Pela bolinha de um dia na tela Hoje, a Semana abre com aquele dia já aberto. A Semana mostra uma linha para cada assunto e uma para cada hábito.
- Na linha de um hábito, bolinha cheia quer dizer feito, mesmo fora do dia combinado. Bolinha apagada quer dizer que era dia dele e não foi marcado. Dia não combinado e sem marca fica só com o espaço.
- Com os Hábitos desligados em K-Cuidados, as linhas deles somem de todas as semanas e voltam quando a pessoa ligar de novo. No alto da Semana, o Kilo fala do assunto ligado que encheu em mais dias, como "5 dias de água". No empate, vale a ordem treino, água, comida e sono.
- O Kilo só diz "É recorde!" quando o número passa o de todas as outras semanas da pessoa. Numa semana vazia, ele diz uma frase leve, sem bronca.
- No Mês, cada dia tem um anel de quatro partes: treino, água, comida e sono. O dia de hoje já vem aberto. O anel se divide em partes iguais só entre os assuntos ligados. Com a comida desligada, são três partes.
- Os filtros do Mês mostram um assunto só. Em Tudo, o treino tem uma cor só. Em Treino, aparecem as cores de hoje, com a legenda e o pontinho de mais de uma anotação.
- Se só o Treino estiver ligado, os filtros somem e o mês mostra as cores de hoje. Tocar num dia mostra o que aconteceu nele, com a cara do Kilo daquele dia. Na Semana, o dia aparece logo abaixo, na mesma tela, com o mesmo conteúdo do Mês.
- No cartão do dia, os copos, as refeições e a noite aparecem sem botão de mudar. Treinos e outras atividades seguem com abrir, corrigir, apagar e anotar. O que não foi anotado aparece como "Não anotado", com a parte do anel apagada.
- Abaixo de treino, água, comida e sono, o cartão mostra os hábitos feitos naquele dia. Eles não entram no anel, não ganham filtro e não mudam a cara do Kilo. Os dias que ainda não chegaram ficam sem anel no Mês e sem bolinha na Semana. Tocar neles mostra "Esse dia ainda não chegou".

## Desenho da tela

Sem tela.

## Como testar

1. Abra o endereço de demonstração e toque na aba Calendário. Veja a Semana sem nenhum dia aberto, com uma linha para cada assunto e uma para o hábito. Na semana de recorde, o Kilo diz "É recorde!".
2. Toque num dia da Semana. Veja logo abaixo o que aconteceu nele, com a cara do Kilo e os hábitos feitos, sem botão de mudar a água, a comida e o sono.
3. Abra o Mês e veja os anéis, com o dia de hoje já aberto. Passe pelos filtros e veja um assunto de cada vez. Em Treino, veja as cores de hoje com a legenda.
4. Toque num dia passado com outra atividade e corrija essa atividade. Veja a correção no cartão do dia.
5. Na sua conta, desligue a comida em K-Cuidados. Veja que ela some da Semana e dos filtros e que o anel fica com três partes. Ligue de novo e veja tudo voltar.
6. Na sua conta, troque entre os quatro temas, use sem internet e abra duas abas. Veja o Calendário funcionar em todos os casos.

## Fora do escopo

- A meta com água por dia, dias seguindo a dieta e horas de sono. Ela vem no pedido seguinte.
- Corrigir água, comida e sono pelo Calendário. A correção continua nas telas de cada assunto.
- Avisos no celular.
- Comparar ou compartilhar semanas.

## Risco

- Se não der certo, dá para voltar ao Calendário de hoje sem perder nada.
- O Calendário só mostra o que as outras telas já guardam, sem mudar o banco.
- Dá para desfazer: não.
- Mexe em: dados.

## O que a IA supôs

- Outra atividade, como corrida ou jiu-jitsu, enche a parte do treino. Ela continua sem contar para as anilhas, a barra, o foguinho e os treinos da semana na meta.
- No alto da Semana, o Kilo fala do assunto ligado que encheu em mais dias, como "5 dias de água". No empate, vale a ordem treino, água, comida e sono.
- O Kilo só diz "É recorde!" quando o número passa o de todas as outras semanas da pessoa. Numa semana vazia, ele diz uma frase leve, sem bronca.
- Abaixo de treino, água, comida e sono, o cartão mostra os hábitos feitos naquele dia. Eles não entram no anel, não ganham filtro e não mudam a cara do Kilo.
- A meta com água por dia, dias seguindo a dieta e horas de sono. Ela vem no pedido seguinte.
- Avisos no celular.
- Comparar ou compartilhar semanas.
- Se não der certo, dá para voltar ao Calendário de hoje sem perder nada.
- Corrigir e apagar treinos e atividades antigas precisa continuar funcionando. Um erro aí mexe no que a pessoa já anotou.
- As telas da meta ficam como estão neste pedido, e quem já tem uma meta não vê nada mudar.
- Nos filtros Água, Comida e Sono, cada dia aparece cheio ou apagado, com a mesma regra do anel.
- O recorde compara o mesmo assunto: dias de água com dias de água das outras semanas.
- Na primeira semana da pessoa, sem outra para comparar, o Kilo não diz que é recorde.
- Quando falta mais de uma coisa no mesmo dia, o Kilo usa a cara já definida no pedido da cara dele.
- Se um hábito foi pausado no meio de uma semana, a linha aparece nela, e os dias de pausa ficam sem bolinha.
- O que a pessoa muda numa aba aparece no Calendário da outra aba.
- Os botões do alto levam às semanas e aos meses anteriores, como no desenho.
