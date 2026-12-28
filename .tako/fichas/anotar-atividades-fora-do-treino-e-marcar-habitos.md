---
id: "anotar-atividades-fora-do-treino-e-marcar-habitos"
repositorio: "bloquinho"
espera: []
versao: 4
risco: { da_para_desfazer: false, mexe_em: [dados] }
tela: { tem: false }
origem: { conversa: 16, mensagens: [1, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 20] }
---

# Anotar atividades fora do treino e marcar hábitos

## Problema

- O dono quer anotar no app o que faz fora do treino.

## Como deve ficar

- Este trabalho só começa depois da água, do sono e da comida, que ficam na mesma fileira de cuidados da tela Hoje. A pessoa anota correr, pedalar, nadar, jiu-jitsu, futebol, corda, alongar, dançar, ler ou outra coisa. O jiu-jitsu continua com a ficha que já tem.
- Cada atividade guarda o tempo e, quando faz sentido, a distância e o esforço. Ela entra no calendário como as atividades de hoje. A distância existe só em correr, pedalar, nadar e caminhada. Na natação ela é em metros, e nas outras em quilômetros.
- O esforço é leve, médio ou puxado. Ele existe em todas as atividades, menos ler e jiu-jitsu. A distância e o esforço são opcionais e começam vazios. O campo de nota continua em todas.
- A pessoa cria um hábito com nome e escolhe de 1 a 7 dias da semana. Ela pode mudar, pausar e apagar. O hábito só aparece na tela Hoje nos dias escolhidos. O quanto já fez na semana conta sobre esses dias, como "3 de 5".
- Mudar os dias do hábito vale de hoje em diante e não mexe nas marcas antigas. O app guarda quais dias valiam em cada época, e quando o hábito ficou pausado. Vale uma marca por dia em cada hábito. Dá para marcar ou desmarcar hoje e ontem. Dias mais antigos não mudam.
- Pausar só esconde o hábito da tela Hoje. As marcas ficam guardadas e voltam quando a pessoa retoma. Apagar tira o hábito e todas as marcas dele, em todos os aparelhos, sem volta. Antes, o app pergunta se a pessoa tem certeza e oferece pausar.
- Atividade e hábito não contam para o foguinho, para a meta nem para o "Dia completo". O que já foi anotado como atividade continua igual, e dá para corrigir e apagar como hoje. Tudo funciona sem internet, em duas abas abertas e nos quatro temas. Nada anotado se perde.
- As atividades ficam guardadas onde já ficam hoje. Os hábitos e as marcas usam as preferências da conta e a tabela dos cuidados do dia, que vem com a água. O banco, onde os dados ficam guardados, não muda.
- Só a pessoa dona da conta vê e muda os hábitos, as marcas, a distância e o esforço.
- As telas e os movimentos são copiados dos desenhos K-Mais, K-Correr, K-Habito e M-Corpo, como explica o docs/desenho/LEIA.md. Onde uma linha desta ficha for diferente do desenho, vale a ficha.
- O botão "Mais", na tela Hoje, abre a tela com as nove atividades e "Fiz outra coisa". Em "Fiz outra coisa", a pessoa escreve o nome ou toca em Caminhada ou Yoga.
- Os botões de anotar atividade no calendário e na tela de treino feito também abrem a tela nova, já no dia certo. A lista antiga sai do app. O tempo começa em 30 minutos, e no jiu-jitsu em 90. Ele muda de 5 em 5 minutos.
- A distância começa vazia e muda de meio em meio quilômetro, ou de 50 em 50 metros na natação. Tocar no número deixa escrever o valor certo, como 5,2 km.
- O esforço começa sem nenhuma opção marcada. Na tela do hábito, a pessoa escolhe os dias da semana, como no desenho K-Habito. Na tela do hábito, a fala do Kilo vira "Me conta. Eu marco com você!".
- Os hábitos aparecem na tela Hoje, logo abaixo da fileira de cuidados. Cada um é um botão com a figura do Kilo, o nome e quanto já fez na semana. Quem não tem hábito não vê nada ali.
- Um toque no hábito marca o dia de hoje, e outro toque desmarca. Na tela do hábito, o botão "Ontem" marca ou desmarca o dia anterior. Ele só aparece se ontem era um dos dias escolhidos.
- Na aba Conta, a linha "Hábitos" do desenho K-Cuidados abre uma lista com todos os hábitos, até os pausados.
- Tocar em um hábito da lista abre a tela dele já preenchida, com "Salvar", "Pausar" ou "Retomar" e "Apagar". Quem já tem um hábito vê "Meus hábitos" no "Mais", logo abaixo de "Criar um hábito".
- A linha "Hábitos" tem uma chave que começa ligada. Desligar esconde todos os hábitos da tela Hoje, sem apagar nem pausar nenhum. Ligar de novo traz tudo como estava.
- Tocar no resto da linha "Hábitos" abre a lista, mesmo com a chave desligada. Quem ainda não tem hábito vê ali o botão "Criar um hábito". Criar um hábito com a chave desligada liga a chave de novo.

## Desenho da tela

Sem tela.

## Como testar

1. No endereço de demonstração, abra "Mais", toque em correr e escreva 5,2 km. Salve e veja a corrida no calendário. Depois corrija, apague e veja que ela sumiu. As atividades antigas continuam iguais.
2. Na demonstração, toque no hábito de hoje, abaixo da fileira de cuidados. Veja a conta da semana subir. Toque de novo e veja a conta voltar.
3. Na demonstração, crie um hábito com o dia de hoje entre os escolhidos e veja que ele aparece na tela Hoje. Mude o nome e veja o nome novo. Pause e veja que ele some da tela Hoje, mas continua na lista. Apague e veja a pergunta antes de ele sair.
4. Na aba Conta, desligue a chave da linha "Hábitos" e veja que os hábitos somem da tela Hoje. Ligue de novo e veja tudo como estava.
5. Na demonstração, troque entre os quatro temas e veja que as telas novas funcionam em todos.
6. Na sua conta, anote sem internet e com duas abas abertas. Veja que nada se perdeu.

## Fora do escopo

- Aviso no celular para lembrar do hábito.
- Mostrar as marcas dos hábitos no calendário. Fica para outro pedido, com o calendário novo.
- Marcar ou desmarcar o hábito em dias antes de ontem.

## Risco

- Dá para voltar o app sem apagar nada. As atividades continuam no calendário com nome, tempo e nota.
- Se o app voltar, a distância, o esforço, os hábitos e as marcas ficam guardados na conta, mas sem aparecer.
- Se o app voltar, corrigir uma atividade na versão antiga apaga a distância e o esforço dela. O dono aceitou isso.
- Apagar um hábito não tem volta. Ele sai com todas as marcas, da conta e de todos os aparelhos, depois que a pessoa confirma. O dono autorizou isso.
- Dá para desfazer: não.
- Mexe em: dados.

## O que a IA supôs

- A distância existe só em correr, pedalar, nadar e caminhada. Na natação ela é em metros, e nas outras em quilômetros.
- O esforço é leve, médio ou puxado. Ele existe em todas as atividades, menos ler e jiu-jitsu.
- A distância e o esforço são opcionais e começam vazios. O campo de nota continua em todas.
- Vale uma marca por dia em cada hábito. Dá para marcar ou desmarcar hoje e ontem. Dias mais antigos não mudam.
- Em "Fiz outra coisa", a pessoa escreve o nome ou toca em Caminhada ou Yoga.
- Os botões de anotar atividade no calendário e na tela de treino feito também abrem a tela nova, já no dia certo. A lista antiga sai do app.
- O tempo começa em 30 minutos, e no jiu-jitsu em 90. Ele muda de 5 em 5 minutos.
- A distância começa vazia e muda de meio em meio quilômetro, ou de 50 em 50 metros na natação. Tocar no número deixa escrever o valor certo, como 5,2 km.
- O esforço começa sem nenhuma opção marcada.
- Na tela do hábito, a fala do Kilo vira "Me conta. Eu marco com você!".
- Os hábitos aparecem na tela Hoje, logo abaixo da fileira de cuidados. Cada um é um botão com a figura do Kilo, o nome e quanto já fez na semana. Quem não tem hábito não vê nada ali.
- Um toque no hábito marca o dia de hoje, e outro toque desmarca.
- Na tela do hábito, o botão "Ontem" marca ou desmarca o dia anterior. Ele só aparece se ontem era um dos dias escolhidos.
- Aviso no celular para lembrar do hábito.
- Mostrar as marcas dos hábitos no calendário. Fica para outro pedido, com o calendário novo.
- Marcar ou desmarcar o hábito em dias antes de ontem.
- Hoje já dá para anotar outra atividade com nome, tempo e nota, mas falta lugar para a distância e o esforço.
- A semana do hábito vai de domingo a sábado, como a do foguinho.
- A pessoa escolhe a figura do hábito entre as quatro do desenho: ler, calma, corpo e lazer.
- Um dia só com atividade continua entrando na frase "dias de treino" do calendário, como já acontece hoje.
- Yoga pede esforço, mas não pede distância. O mesmo vale para a atividade com nome escrito pela pessoa.
- Neste pedido, só a linha "Hábitos" do desenho K-Cuidados é feita. As outras linhas vêm dos pedidos delas.
