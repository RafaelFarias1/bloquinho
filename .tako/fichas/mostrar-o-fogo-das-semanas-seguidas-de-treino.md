---
id: "mostrar-o-fogo-das-semanas-seguidas-de-treino"
repositorio: "bloquinho"
espera: []
versao: 3
risco: { da_para_desfazer: false, mexe_em: [dados] }
tela: { tem: false }
origem: { conversa: 10, mensagens: [1, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20] }
---

# Mostrar o fogo das semanas seguidas de treino

## Problema

- Falta no app um fogo que conte as semanas seguidas de treino da pessoa.

## Como deve ficar

- A semana vai de domingo a sábado. Quem bate a meta de treinos ganha mais uma semana no fogo. A meta começa em 3, e a pessoa pode mudar de 1 a 7.
- Conta todo treino encerrado com pelo menos um exercício de musculação anotado. Só cardio, jiu-jitsu e outras atividades não contam. Dois treinos no mesmo dia contam como dois.
- A meta nova vale da semana atual em diante. Cada semana passada fica com a meta que tinha. As semanas de antes da novidade usam a meta 3.
- Semana já batida continua batida: se a pessoa sobe a meta depois, a nova começa no domingo. Se ela baixa a meta e já tem treinos suficientes, a semana conta na hora, sem festa.
- A semana atual nunca apaga o fogo. No domingo, se a semana que acabou não bateu a meta, ele volta a zero, sem exceção, nem para doença. O recorde continua guardado.
- O fogo cresce com 1, 4, 8, 12, 26 e 52 semanas. Ele sai dos treinos já anotados e já começa contando as semanas passadas.
- Após 6 semanas seguidas, o app avisa na semana seguinte que é hora do deload, a semana mais leve. Quem já tiver 6 ou mais na chegada da novidade vê logo. A pessoa aceita ou adia.
- Os treinos ficam leves do toque em "Fechado!" até sábado. O que foi treinado antes continua normal. O fogo continua se a pessoa bater a meta.
- O treino leve tem metade das séries, arredondada para cima: 3 viram 2, e 5 viram 3. As técnicas em blocos seguem a regra. O cardio e o peso sugerido ficam iguais.
- O treino leve não conta como falha nem muda o peso da próxima vez. O próximo treino normal é comparado com o último normal.
- Quem adiou vê o aviso na semana seguinte, até aceitar. Quem aceitou só vê após mais 6 semanas seguidas, contadas do fim do deload. Se o fogo apaga, o aviso some até completar 6 novas.
- Quem aceitou pode desistir na mesma semana. Os próximos treinos voltam com todas as séries, os já feitos continuam leves, e o aviso volta na semana seguinte.
- As telas e os movimentos são copiados dos desenhos K-HojeFogo, K-Fogo (claro: L-Fogo), K-FogoSubiu, K-Deload, K-HojeDeload, K-FogoApagou e M-Fogo, que estão em docs/desenho/telas. O docs/desenho/LEIA.md explica como copiar.
- Na tela Hoje, o número com o fogo fica no alto, à direita. Tocar nele abre a tela do fogo. A pessoa muda a meta de treinos na tela do fogo.
- Quando a pessoa bate a meta da semana, a tela de festa aparece logo depois da tela de fim do treino, uma vez só por semana.
- A tela de festa diz "Seu fogo cresceu!" quando o fogo muda de tamanho. Nas outras semanas, diz "Seu fogo continua aceso!". Se o fogo apagou, a tela do fogo apagado aparece sozinha uma vez, quando a pessoa abre o app na semana nova.
- Depois, o alto da tela Hoje mostra o fogo apagado com o número 0. Tocar nele abre a mesma tela, e dá para mudar a meta ali.
- Quem nunca teve fogo não vê essa tela sozinha. Se tocar no 0, vê o mesmo desenho com o texto "Bora acender o fogo?" e também pode mudar a meta.
- Na semana de deload, a tela do fogo tem um botão discreto: "Voltar ao treino normal". No fim do treino leve, aparece a tela calma de treino feito, sem porcentagem e sem perguntar o motivo.
- No calendário, o dia do treino leve fica com a cor de Igual. No gráfico do histórico, o treino leve não entra. Antes de apagar um treino antigo, o app avisa quando isso vai mexer no fogo.

## Desenho da tela

Sem tela.

## Como testar

1. No celular, abra o endereço da demonstração com o fogo a um treino de crescer. Termine um treino de musculação e veja, depois da tela de fim, a tela "Seu fogo cresceu!". Compare com o desenho.
2. Abra o endereço da demonstração com o aviso de deload e toque em "Fechado!". Veja os treinos com metade das séries: onde havia 3, aparecem 2. O cardio continua igual.
3. Ainda nessa demonstração, abra a tela do fogo e toque em "Voltar ao treino normal". Veja o próximo treino com todas as séries.
4. Abra o endereço da demonstração com o fogo que acabou de apagar. Veja a tela aparecer sozinha. Depois, veja o número 0 no alto da tela Hoje e toque nele para abrir a mesma tela.
5. Abra a sua conta e veja se o número do fogo bate com as semanas que você treinou.

## Fora do escopo

- Água, comida e sono.
- Meta em meses.
- Temas novos.
- Aviso no celular.

## Risco

- Se você não gostar, o app volta para a versão anterior, e nenhum treino anotado é apagado.
- A meta e as semanas de deload ficam guardadas na conta de cada pessoa, junto das preferências, mesmo se a novidade sair do app. O banco de dados não muda.
- Se a novidade sair, os treinos leves já feitos ficam no histórico e passam a ser comparados como treinos comuns.
- Se a pessoa apaga um treino antigo, o fogo e o recorde são contados de novo com os que sobraram. O fogo pode diminuir ou apagar, e o recorde pode baixar. O treino apagado não volta.
- Dá para desfazer: não.
- Mexe em: dados.

## O que a IA supôs

- Semana já batida continua batida: se a pessoa sobe a meta depois, a nova começa no domingo. Se ela baixa a meta e já tem treinos suficientes, a semana conta na hora, sem festa.
- Quem aceitou pode desistir na mesma semana. Os próximos treinos voltam com todas as séries, os já feitos continuam leves, e o aviso volta na semana seguinte.
- Quando a pessoa bate a meta da semana, a tela de festa aparece logo depois da tela de fim do treino, uma vez só por semana.
- A tela de festa diz "Seu fogo cresceu!" quando o fogo muda de tamanho. Nas outras semanas, diz "Seu fogo continua aceso!".
- Na semana de deload, a tela do fogo tem um botão discreto: "Voltar ao treino normal".
- No fim do treino leve, aparece a tela calma de treino feito, sem porcentagem e sem perguntar o motivo.
- No calendário, o dia do treino leve fica com a cor de Igual. No gráfico do histórico, o treino leve não entra.
- Ainda nessa demonstração, abra a tela do fogo e toque em "Voltar ao treino normal". Veja o próximo treino com todas as séries.
- Quem sente falta do fogo é a pessoa que treina e quer ver se está mantendo o ritmo de uma semana para outra.
- O fogo entra no lugar da conta de treinos da semana que hoje fica no alto da tela Hoje. Ele aparece antes e depois do treino do dia.
- Depois de um treino leve, a porcentagem também sai da tela Hoje, e não só da tela de fim do treino.
- Apagar só um exercício do histórico segue a mesma regra de apagar um treino: o fogo é contado de novo, e o app avisa antes se isso mexer nele.
- Quem usa dois aparelhos, um deles sem internet, não perde a meta nem o deload escolhidos no outro. O app precisa juntar as escolhas com cuidado.
- O botão "Voltar ao treino normal" não tem desenho. Ele vai seguir o estilo dos botões discretos que já existem.
- A festa das semanas em que o fogo não muda de tamanho não tem desenho próprio. Ela usa o mesmo desenho do fogo que cresceu, com o outro texto.
