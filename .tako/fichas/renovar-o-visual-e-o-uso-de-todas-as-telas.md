---
id: "renovar-o-visual-e-o-uso-de-todas-as-telas"
repositorio: "bloquinho"
espera: []
versao: 7
risco: { da_para_desfazer: false, mexe_em: [dados] }
tela: { tem: true, desenho: aprovado }
origem: { conversa: 2, mensagens: [1, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 21, 23, 24, 25] }
---

# Renovar o visual e o uso de todas as telas

## Problema

- O visual do Bloquinho está feio ou cansado.
- O dono quer melhorar todas as telas, na aparência e no jeito de usar.

## Como deve ficar

- Todas as telas mudam de uma vez, em uma entrega só.
- O app continua com cara de caderno, mas com um visual bem diferente: moderno, limpo e com poucas linhas.
- O app destaca o treino da vez, que é o que vem depois do último feito, na ordem da lista. Depois do último, volta ao primeiro.
- A pessoa continua livre para escolher qualquer outro treino.
- Depois de anotar um exercício, o app abre sozinho o próximo que falta, já com a carga sugerida. Ele espera a pessoa tocar em começar.
- Treino encerrado pela metade conta como feito se pelo menos um exercício foi anotado. O app passa a destacar o seguinte da lista.
- Quem quiser terminar o que faltou toca no treino e escolhe o exercício.
- A pessoa pode corrigir uma atividade anotada no Calendário. Dá para mudar tudo, menos o dia.
- Na tela de editar treino, dá para subir e também descer um exercício na lista.
- As animações ficam todas, só que mais rápidas. Nenhuma faz a pessoa esperar para tocar no próximo botão.

## Desenho da tela

- Em todas as telas: papel claro, letras e números bem grandes, e cor forte só no que importa. O azul, o violeta e o amarelo continuam.
- A letra de mão aparece só no que a pessoa escreve, como nomes e notas, em tamanho grande. Carga, reps, tempo, botões e títulos ficam em letra de imprensa, grande e forte.
- A capa azul fica inteira na tela de entrar e vira uma faixa lisa no topo do Caderno. Nas outras telas, o papel ocupa tudo, sem borda azul.
- O carimbo aparece só em dia treinado, série feita e resultado, maior e fácil de ler.
- Caderno: o treino da vez aparece grande no topo, com um botão de começar. Os outros ficam menores embaixo.
- Caderno com treino em andamento: ele ocupa o topo, com um botão de continuar.
- Caderno depois do treino: um aviso de treino feito hoje, com o resultado em uma linha e quantos exercícios foram feitos, como 3 de 5.
- Embaixo do aviso, o próximo treino aparece menor, sem o botão grande de começar. No dia seguinte, ele volta a ficar grande no topo.
- Caderno: ficam só o treino do dia, a semana e os outros treinos. O quadro de como funciona aparece só para quem está começando.
- Conta: recebe a Cola das técnicas, que explica cada tipo de série. Dentro de cada exercício, a explicação continua a um toque.
- Durante o treino: um botão volta para a lista, para quando o aparelho estiver ocupado. Depois do último exercício, aparece o resultado.
- Fim do treino com progresso: uma comemoração grande mostra quanto a pessoa progrediu e quais cargas sobem na próxima vez. É a maior comemoração do app.
- Fim de um treino mais fraco: não tem festa. Aparece uma frase de apoio e a pergunta do motivo, como hoje.
- Fim do treino: a tabela completa fica embaixo, fechada, e abre com um toque.
- Editar treino: cada exercício ocupa uma linha, com o nome, um resumo e os botões de subir e descer.
- Editar treino: um toque abre o exercício, e só um fica aberto por vez. Exercício novo já nasce aberto.
- Histórico: a linha do gráfico mostra a carga mais alta de cada treino, com as reps escritas embaixo. A lista com todos os treinos segue logo abaixo.
- Histórico: exercício sem peso continua mostrando as reps, e o de tempo continua mostrando os minutos.
- Calendário: um botão de corrigir abre a mesma ficha da atividade, já preenchida.

Desenho aprovado: Uma coisa por vez. O treino da vez ocupa quase a tela toda, como a capa de uma página. A letra é a maior das três opções, boa para ler de longe. A semana vira uma linha curta, e os outros treinos ficam em botões pequenos no pé. Nas outras telas, a ideia se repete: um assunto por tela e muito espaço livre. Em troca, aparece menos informação, como a data da última vez dos outros treinos.

De cima para baixo, uma linha da tela em cada item:

- apagado "Semana: 2 dias treinados"
- espaço vazio
- texto "Hoje é dia de"
- título "Costas"
- em destaque "5 exercícios"
- espaço vazio
- botão "Começar"
- espaço vazio
- apagado "Prefere outro treino?"
- botão "Pernas", botão "Peito"

## Como testar

1. No celular, abra o modo de demonstração, que tem treinos de exemplo. Veja no topo do Caderno um treino grande, com o botão de começar ou de continuar, e os outros menores embaixo.
2. Comece um treino e anote um exercício. Veja o próximo abrir sozinho, com a carga sugerida, esperando você tocar em começar. Veja também o botão que volta para a lista.
3. Anote até o último exercício. Veja o resumo grande do resultado e a tabela fechada, que abre com um toque. Volte ao Caderno e veja o aviso de treino feito hoje.
4. Abra editar treino. Veja os exercícios fechados, um por linha. Desça um deles e veja a ordem mudar. Abra dois, um depois do outro, e veja que só o último fica aberto.
5. No Calendário, toque em corrigir em uma atividade, como uma corrida. Veja a ficha já preenchida, mude algo, salve e veja a anotação nova no lugar da antiga, no mesmo dia.
6. Passe por cada tela no tema claro e no escuro, incluindo entrar, histórico e Conta. Veja letras grandes, poucas linhas, o gráfico com a carga e a Cola das técnicas na Conta.

## Fora do escopo

- Mudar a conta que diz se a carga sobe, mantém ou baixa.
- Mudar os treinos de academia já anotados.
- Mudar a forma de entrar na conta.
- Mudar o nome e o logo.
- Trazer de volta a espiral e a folha pautada antigas.
- Criar um botão para cada pessoa escolher entre o visual velho e o novo.
- Mudar o dia de uma atividade ao corrigir no Calendário.

## Risco

- Se o visual novo não agradar, o app inteiro volta para a versão de hoje, de uma vez, sem perder nenhum treino anotado.
- A correção no Calendário fica no lugar da anotação antiga, no aparelho e na conta da pessoa. A versão antiga não fica guardada, então uma correção errada não tem volta.
- Tudo muda de uma vez, então há muitas telas para conferir no mesmo teste.
- Dá para desfazer: não.
- Mexe em: dados.

## O que a IA supôs

- Quem sofre com o visual cansado é quem usa o app para treinar, quase sempre no celular, na academia.
- As 4 janelas que sobem por cima também mudam: reps da falha, motivo da queda, outra atividade e pôr na tela do celular.
- No tema escuro, o papel fica escuro, com a mesma ideia de poucas linhas e letras grandes.
- Quem ainda não fez nenhum treino vê o primeiro da lista em destaque.
- Quem ainda não criou nenhum treino vê no topo um convite para criar o primeiro.
- Se a pessoa pular um exercício, o app abre o próximo que falta, na ordem da lista. Os pulados voltam no fim.
- Treino igual ao anterior, sem progresso nem queda, mostra o resumo sem festa e sem perguntar o motivo.
- Se a pessoa corrigir uma atividade de jiu-jitsu para outro tipo, as anotações de rolas e golpes saem.
- As atividades corrigidas continuam corrigidas se o app voltar para a versão de hoje.
- O padrão visual escrito do projeto (DESIGN.md) é atualizado para o visual novo.
- Para ver a tela de entrar no teste, basta sair da conta de exemplo. Nada do dono é apagado.
