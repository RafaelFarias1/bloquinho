---
id: "trocar-o-visual-das-telas-do-treino-pelo-do-kilo"
repositorio: "bloquinho"
espera: []
versao: 3
risco: { da_para_desfazer: false, mexe_em: [dados] }
tela: { tem: false }
origem: { conversa: 6, mensagens: [1, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 21, 23, 24, 25, 26] }
---

# Trocar o visual das telas do treino pelo do Kilo

## Problema

- As telas do treino ainda têm o visual antigo, sem o Kilo e sem os movimentos. Quem treina com o app ainda não vê o desenho novo.

## Como deve ficar

- As telas do treino ficam com o visual novo, com o Kilo e os movimentos, copiados dos desenhos prontos. É a etapa 2 do plano.
- O app põe um treino em destaque, na ordem da lista. Depois do último, volta ao primeiro. Um treino que ficou aberto aparece antes.
- Um treino encerrado pela metade conta como feito se tiver pelo menos um exercício anotado. O app passa para o próximo da lista. Vale também para o treino que o app encerra sozinho depois de 6 horas parado.
- Se a pessoa tem um treino próprio, o destaque é sempre um treino dela. O exemplo fica no fim da lista, com etiqueta, e dá para abrir ou apagar. Se ela editar ou anotar algo nele, ele vira um treino normal e entra na ordem.
- Ao começar, o app vai direto para a série, já com a carga sugerida. O preparo só aparece na primeira vez do exercício, para escolher a carga, e no cardio.
- Depois de anotar um exercício, o app abre sozinho o próximo que falta. Os pulados voltam no fim. Depois do último, aparece o fim do treino.
- Quem falha antes nas séries normais diz quantas reps saíram, descansa e segue para a próxima série. Se era a última, vai para a tela de exercício feito. Nas técnicas com blocos, falhou, o exercício acaba, como hoje.
- Só anotar pode ser tocado no meio do exercício. As séries feitas ficam como estão, e o app preenche só as que faltam com as reps e a carga do plano. Depois a pessoa pode corrigir antes de anotar.
- O nome Kilo já aparece nas telas do treino. O ícone, o título do app e as outras telas continuam como Bloquinho.
- O visual novo fica só na versão de teste. Ele só vai ao ar quando a etapa 3 também estiver pronta.
- O jeito de guardar os treinos não muda.
- Existe uma segunda demonstração, que começa como conta nova, só com o treino de exemplo. Ela abre por um endereço próprio, não cria conta e não mexe nos treinos de ninguém.
- Hoje: mostra um treino em destaque e os outros logo abaixo. Dá para escolher qualquer um. Hoje: no fim da tela ficam dois botões lisos, Novo treino e Entender as técnicas. Os mesmos botões ficam no fim da tela de treino feito. A barra de baixo já muda para o visual novo em todas as telas em que aparece.
- Primeiro dia: o Kilo dá oi, com o botão grande Montar meu treino e um menor, Ver o treino de exemplo. Quando a pessoa monta um treino ou anota o primeiro exercício, passa a ver a tela Hoje.
- Série: a pessoa toca no número para mudar a carga. Série: o botão Terminei fica bem grande. No alto, o botão Mais abre uma folha de baixo com Encerrar aqui, desfazer a série, o som e a explicação da técnica. Descanso: dá para desfazer a série e mudar a carga da próxima, como hoje.
- Lista: a pessoa toca nela para escolher outro exercício, por exemplo quando o aparelho está ocupado. Lista: com o treino começado, continua o botão de encerrar o treino por aqui, com um segundo toque para confirmar, como hoje.
- Exercício feito: tocar em uma série abre uma folha de baixo com as reps e, nas séries normais, a carga dela. Na última série, a folha também tem Apagar. Se faltou marcar uma, aparece um botão para pôr. No cardio, dá para corrigir o tempo e a distância.
- Exercício feito: descartar o exercício fica no botão Mais e pede um segundo toque. Quando o app não sabe quantas reps saíram, ele pergunta na própria tela. Sair pela Lista no meio de um exercício: o app avisa que vai sair sem anotar e pede mais um toque. Se nenhuma série foi feita, sai direto. No cardio com o relógio andando, também avisa.
- Fim de treino igual ao anterior, ou do primeiro treino: tela calma, com o Kilo contente, sem confete e sem perguntar o motivo. No primeiro, ele diz que vai comparar na próxima vez. Fim de treino pela metade: a tela do dia fraco, com quantos exercícios foram feitos e o botão para contar o que rolou. O que rolou: além dos motivos, continua o campo para escrever mais, como hoje.
- Treino feito: o Kilo dormindo fica até o fim do dia. Quem quiser treinar de novo toca no próximo treino ou escolhe outro logo abaixo. No dia seguinte, volta a tela Hoje.

## Desenho da tela

Sem tela.

## Como testar

1. No celular, abra a demonstração e faça um treino inteiro que melhora, com um cardio e uma técnica com blocos. Veja o app abrir sozinho o próximo exercício e, depois do último, o fim do treino.
2. Ainda na demonstração, faça um treino mais fraco e toque em Falhei antes em uma série normal. Diga as reps e veja o descanso começar e a próxima série chegar. Se for a última, veja a tela de exercício feito.
3. Em outro exercício, faça uma série e toque em Lista. Veja o aviso de que vai sair sem anotar. Volte sem confirmar, toque em Só anotar e veja a série feita igual e as que faltavam preenchidas.
4. Olhe as telas do treino no claro e no escuro e compare com os desenhos. Veja o mesmo visual, com o Kilo e os movimentos.
5. Abra a demonstração de conta nova. Veja o Kilo dando oi, monte um treino e faça o primeiro até o fim. Veja a tela calma, sem confete, dizendo que vai comparar na próxima vez.
6. Na versão de teste, abra a sua conta só para olhar, sem começar nem anotar nada. Veja que os treinos antigos continuam lá.

## Fora do escopo

- Mudar Calendário, Histórico, Editar, Conta e Entrar. Essas telas continuam com a cara de caderno, funcionando como hoje. Só a barra de baixo muda.
- Pôr o visual novo no ar antes de a etapa 3 ficar pronta.
- Trocar o ícone, o título do app e o nome Bloquinho nas outras telas.
- Levar a explicação das técnicas para Conta. Isso fica para a etapa 3.

## Risco

- Dá para voltar ao visual de hoje sem perder treino. O que foi anotado no visual novo continua aparecendo.
- A versão de teste abre a sua conta de verdade. Se você anotar algo ali, isso entra no seu histórico real. O dono autorizou, só para olhar.
- Quem tocar em Lista no meio de um exercício e confirmar perde as séries dele que ainda não foram anotadas.
- Apagar a última série, descartar o exercício ou apagar o treino de exemplo tira esses dados do app.
- Dá para desfazer: não.
- Mexe em: dados.

## O que a IA supôs

- As telas sem desenho no claro usam as mesmas cores claras de Hoje, Série, Descanso e Fim.
- O treino pela metade mostra a tela do dia fraco mesmo quando a pessoa melhorou no que fez, porque a conta de hoje já funciona assim.
- No dia fraco, a tela mostra o que a conta do app mandar em cada exercício, mesmo quando for baixar o peso. O desenho fala só em repetir.
- Montar meu treino e Novo treino abrem a tela Editar de hoje, ainda com a cara de caderno.
- Na tela Hoje, Bora! abre direto a série. Tocar no cartão do treino abre a lista de exercícios, com Editar e o último resultado, como no desenho.
- O botão Fiz outra atividade fica na tela de treino feito, como no desenho, e funciona como hoje.
- Um treino aberto sem nenhum exercício anotado não conta como feito. Depois de 6 horas ele some, como hoje, e o mesmo treino volta ao destaque.
- O fim do dia é a meia-noite no relógio do celular.
- Se o celular estiver ajustado para reduzir movimentos, o app mostra menos movimento.
