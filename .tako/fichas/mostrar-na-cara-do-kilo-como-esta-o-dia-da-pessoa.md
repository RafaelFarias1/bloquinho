---
id: "mostrar-na-cara-do-kilo-como-esta-o-dia-da-pessoa"
repositorio: "bloquinho"
espera: []
versao: 6
risco: { da_para_desfazer: true, mexe_em: [dinheiro] }
tela: { tem: false }
origem: { conversa: 17, mensagens: [1, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 22, 23, 24] }
---

# Mostrar na cara do Kilo como está o dia da pessoa

## Problema

- Hoje a cara do Kilo na tela Hoje não mostra como está o dia da pessoa em água, comida e sono.

## Como deve ficar

- Este pedido só começa depois que a água, o sono e a comida estiverem prontos. A cara junta água, comida e sono. Falta água, ele fica com sede. Falta comida, com fome. Sono ruim, acabado. Faltando duas ou três coisas, as caras se juntam, como no desenho.
- Com tudo em ordem e alguma coisa anotada hoje (água, comida ou a noite), ele fica forte e sorrindo. Sem nada anotado hoje, ele continua acenando. A água esperada cresce com o dia: um quarto da meta ao meio-dia, metade às 15 horas e três quartos às 19 horas. Com meta de 8, são 2, 4 e 6 copos.
- A comida também segue a hora: a primeira refeição até as 11 horas, a segunda até as 15, a terceira até as 18 e a quarta até as 22. Antes do primeiro horário, ele não cobra nada. A tela da água passa a usar a mesma regra de sede, para as duas telas nunca se contradizerem.
- Caprichei, Normal, Besteira e o que veio da dieta matam a fome. Vale só a última refeição que já devia ter acontecido. Anotar que comeu uma refeição mais nova mata a fome, mesmo com a antiga em branco.
- “Não comi” deixa o Kilo com fome até a pessoa anotar que comeu a refeição seguinte. Na janta, como não há refeição seguinte, a fome passa e o cartão da comida some até o dia seguinte.
- Sono ruim é dormir menos de 6 horas ou acordar moído. Só vale a noite de hoje. Sem nada anotado, ele não fica cansado. O que a pessoa desligou ou nunca anotou não deixa o Kilo mal. Conta nova começa bem. Depois de 7 dias sem anotar água, ele para de ficar com sede. A comida segue a mesma regra. Quando a pessoa anota de novo, ele volta a acompanhar.
- O treino fica com o botão grande de uma hora antes até três horas depois do horário de costume, que é o do meio entre os últimos cinco treinos. Fora desse tempo, sede ou fome ficam com o botão, e o treino aparece logo abaixo.
- Quem ainda não tem treino feito vê sempre o treino no botão grande. Com um treino aberto, o botão é sempre “Continuar”. Quando sede e fome disputam o botão grande, a água vem primeiro e a comida depois. Durante o treino, a cara não muda.
- A cara não mexe no foguinho, na meta nem no “Dia completo”. Ela sai do que já foi anotado, não guarda nada novo, e o banco não muda. Funciona nos quatro temas e sem internet. As caras e os movimentos são copiados dos desenhos M-Cara, K-DiaCansado e K-DiaFome, como explica o docs/desenho/LEIA.md.
- A cara de sede, fome ou cansaço entra no dia de treino, na semana leve e depois do treino feito, se algo estiver faltando. Se nada falta, ele balança na rede na semana leve ou dorme depois do treino, como hoje.
- As boas-vindas, a manhã com “Primeiro copo”, o “Dia completo” e o treino aberto ficam como estão, sem a cara nova. Forte ou acenando, ele chama para o treino do dia, como hoje.
- Nas outras sete caras, ele usa as falas do desenho, curtas e com carinho, nunca bronca: “Que sede… me dá um copo?”, “Minha barriga tá roncando!”, “Dormi mal. Tô só o pó.”, “Tô seco e com fome…”, “Seco e sem dormir. Ai.”, “Fome e sono, tudo junto…” e “Socorro! Cuida de mim?”.
- O cartão da água é igual ao “Primeiro copo” da manhã, com o título “Hora da água”, o botão “Bebi!” e uma linha como “Faltam 2 copos para matar a sede”. Cada toque em “Bebi!” anota um copo ali mesmo e baixa o número. No zero, a cara melhora na hora, e o botão passa para a comida, se houver fome, ou volta para o treino.
- O título do cartão da comida segue a hora: “Hora do café” até as 11, “Hora do almoço” até as 15, “Hora do lanche” até as 18 e “Hora da janta” depois. Quem tem dieta vê embaixo a lista dessa refeição.
- “Comi!” abre a tela da comida já nessa refeição, e a pessoa pode trocar. Se ela marcou “Não comi” nessa refeição, o cartão mostra a seguinte.
- Na hora do treino, ou para quem ainda não tem treino feito, o Kilo mostra a cara e a fala de sede ou fome, mas a tela fica só com o cartão do treino. Água e Comida ficam na fileira logo abaixo.
- Antes do treino, se ele estiver cansado, o cartão do treino diz “Dormiu 5 h. Se pesar, vai de leve.” ou “Acordou moído. Se pesar, vai de leve.”. O treino em si não muda.
- Depois do treino feito, com sede ou fome, o cartão com “Bebi!” ou “Comi!” aparece logo abaixo do Kilo, e o resultado do treino vem em seguida. Depois do treino feito, só cansado, a cara muda e ele diz “Feito, mesmo cansado! Agora descansa.”, sem botão grande.
- Com menos movimento ligado no celular, a cara fica parada. Há oito endereços de demonstração, um para cada cara, que abrem no ponto certo a qualquer hora.
- Junto vai um conserto na tela de anotar atividade. Em Correr, Pedalar e Caminhada, a palavra “Distância” cabe inteira em uma linha, e o número fica no meio, entre o menos e o mais, como o do tempo. Vale também em celular estreito.

## Desenho da tela

Sem tela.

## Como testar

1. Abra os oito endereços de demonstração, um por vez. Veja em cada um a cara, a fala e o botão grande certos.
2. No endereço de sede e fome, toque em “Bebi!” até a sede passar. Veja o número de copos baixar, a cara melhorar e o botão virar “Comi!”.
3. Toque em “Comi!”, anote a refeição e volte para a tela Hoje. Veja o Kilo ficar forte.
4. No endereço só do cansaço, veja o recado “Se pesar, vai de leve.” no cartão do treino. Faça o treino até o fim e veja a fala “Feito, mesmo cansado! Agora descansa.”.
5. Troque entre os quatro temas. Veja que o Kilo e os cartões aparecem bem em todos. Ligue o menos movimento no celular e abra a tela Hoje. Veja a cara certa, mas parada.
6. Abra “Mais”, toque em Correr e veja “Distância” inteira em uma linha, com o número no meio.

## Fora do escopo

- Aviso no celular.
- Conselho de saúde.
- Hábitos na cara do Kilo.
- Escolher os horários da cobrança.
- Uma chave para desligar só a cara.
- A tela de experimentar K-Cara.

## Risco

- Se a novidade sair, a tela Hoje volta a ser como antes, e tudo o que a pessoa anotou continua guardado.
- O pedido não mexe em dinheiro nem em quem pode entrar. Ele só lê o que a pessoa já anotou, e “Bebi!” anota um copo como já faz na tela da manhã.
- Se a tela da água e a tela Hoje usarem regras diferentes, uma pode mostrar sede e a outra não. Por isso as duas usam a mesma regra.
- Dá para desfazer: sim.
- Mexe em: dinheiro.

## O que a IA supôs

- “Não comi” deixa o Kilo com fome até a pessoa anotar que comeu a refeição seguinte. Na janta, como não há refeição seguinte, a fome passa e o cartão da comida some até o dia seguinte.
- Depois de 7 dias sem anotar água, ele para de ficar com sede. A comida segue a mesma regra. Quando a pessoa anota de novo, ele volta a acompanhar.
- O treino fica com o botão grande de uma hora antes até três horas depois do horário de costume, que é o do meio entre os últimos cinco treinos. Fora desse tempo, sede ou fome ficam com o botão, e o treino aparece logo abaixo.
- Quem ainda não tem treino feito vê sempre o treino no botão grande. Com um treino aberto, o botão é sempre “Continuar”.
- A cara de sede, fome ou cansaço entra no dia de treino, na semana leve e depois do treino feito, se algo estiver faltando. Se nada falta, ele balança na rede na semana leve ou dorme depois do treino, como hoje.
- As boas-vindas, a manhã com “Primeiro copo”, o “Dia completo” e o treino aberto ficam como estão, sem a cara nova.
- O cartão da água é igual ao “Primeiro copo” da manhã, com o título “Hora da água”, o botão “Bebi!” e uma linha como “Faltam 2 copos para matar a sede”.
- Cada toque em “Bebi!” anota um copo ali mesmo e baixa o número. No zero, a cara melhora na hora, e o botão passa para a comida, se houver fome, ou volta para o treino.
- Na hora do treino, ou para quem ainda não tem treino feito, o Kilo mostra a cara e a fala de sede ou fome, mas a tela fica só com o cartão do treino. Água e Comida ficam na fileira logo abaixo.
- Antes do treino, se ele estiver cansado, o cartão do treino diz “Dormiu 5 h. Se pesar, vai de leve.” ou “Acordou moído. Se pesar, vai de leve.”. O treino em si não muda.
- Depois do treino feito, com sede ou fome, o cartão com “Bebi!” ou “Comi!” aparece logo abaixo do Kilo, e o resultado do treino vem em seguida.
- Depois do treino feito, só cansado, a cara muda e ele diz “Feito, mesmo cansado! Agora descansa.”, sem botão grande.
- Há oito endereços de demonstração, um para cada cara, que abrem no ponto certo a qualquer hora.
- Abra os oito endereços de demonstração, um por vez. Veja em cada um a cara, a fala e o botão grande certos.
- No endereço de sede e fome, toque em “Bebi!” até a sede passar. Veja o número de copos baixar, a cara melhorar e o botão virar “Comi!”.
- Toque em “Comi!”, anote a refeição e volte para a tela Hoje. Veja o Kilo ficar forte.
- No endereço só do cansaço, veja o recado “Se pesar, vai de leve.” no cartão do treino. Faça o treino até o fim e veja a fala “Feito, mesmo cansado! Agora descansa.”.
- Na tela da água, a sede passa a começar ao meio-dia. A ficha da água dizia 15 horas, com menos da metade da meta.
- As falas das sete caras estão escritas no desenho K-Cara, e não no M-Cara. O texto vem de lá, sem levar a tela de experimentar para o app.
- Como a fome só é cobrada a partir das 11 horas, o título “Hora do café” quase não deve aparecer.
- Marcar “Não comi” no café antes das 11 horas não deixa o Kilo com fome antes desse horário.
- Quem tem menos de cinco treinos feitos usa os que tiver para achar o horário de costume.
- Quem não tem dieta vê no cartão da comida só o título e o botão “Comi!”.
- Depois do treino feito, com sede ou fome, ele usa as mesmas falas do desenho. Com sede e fome juntas, aparece só um cartão por vez, e o da água vem primeiro.
- Se a pessoa dormiu menos de 6 horas e também acordou moída, o cartão do treino mostra as horas dormidas.
- O dia vira à meia-noite do celular, como na ficha da água, e a cobrança recomeça junto.
- Os endereços de demonstração não mexem na conta de ninguém, como os que o app já tem.
