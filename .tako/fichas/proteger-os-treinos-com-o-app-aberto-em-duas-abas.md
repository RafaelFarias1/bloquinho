---
id: "proteger-os-treinos-com-o-app-aberto-em-duas-abas"
repositorio: "bloquinho"
espera: []
versao: 2
risco: { da_para_desfazer: false, mexe_em: [dados] }
tela: { tem: false }
origem: { conversa: 5, mensagens: [1, 3, 4, 5, 6, 7, 8, 10, 11, 12] }
---

# Proteger os treinos com o app aberto em duas abas

## Problema

- Com o app aberto em duas abas na mesma conta, a aba mais velha pode guardar o caderno dela por cima do mais novo.
- Depois, o app acha que a pessoa apagou os treinos que faltam e apaga também na conta. Quem usa duas abas perde treinos sem ter apagado nada.

## Como deve ficar

- Antes de guardar, a aba junta o que mudou nela com o que a outra já guardou. Nada some, nem o treino que ainda não subiu para a conta.
- Isso vale para treinos, registros, edições e ajustes.
- Se as duas abas mudarem a mesma coisa, vale a última que foi guardada, e só naquele item. O resto das duas abas fica.
- O app só apaga um treino na conta quando tem certeza de que a pessoa apagou. Na dúvida, o treino fica na conta e volta para o aparelho.
- O treino apagado com o botão continua apagado, mesmo se a outra aba ainda mostrar.
- Se a pessoa apagar um treino em uma aba e depois mudar algo nele pela outra, o treino volta inteiro, com a mudança, no aparelho e na conta. Se mudar primeiro e apagar depois, ele fica apagado.
- Antes de sair da conta, o app junta as duas abas e tenta subir tudo.
- Um teste automático cobre o caso das duas abas e falha sem o conserto.

## Desenho da tela

Sem tela.

## Como testar

1. Abra o app em duas abas. Na segunda, crie um treino e espere subir. Desligue a internet, mude um ajuste na primeira e feche as duas. Ligue a internet e abra o app de novo. O treino e o ajuste têm de estar lá.
2. Abra a mesma conta em outro aparelho. O treino e o ajuste do passo anterior também têm de estar lá.
3. Com as duas abas abertas, mude o nome do mesmo treino em uma e depois na outra. Veja que ficou o último nome guardado e que os outros treinos continuam lá.
4. Apague um treino em uma aba e volte para a outra sem mexer nele. Veja que o treino continua apagado.
5. Abra o mesmo treino nas duas abas. Apague em uma e, na outra, que ainda mostra o treino, mude algo nele. Veja que ele volta inteiro, com a mudança.
6. Desligue a internet, crie um treino em uma aba e toque em sair da conta na outra. Veja o aviso "tem coisa sem subir. sair mesmo?". Não confirme, para não perder o treino.

## Fora do escopo

- Trazer de volta os treinos que já foram apagados. O conserto protege daqui para a frente.
- A mesma série em andamento aberta nas duas abas. Ela é guardada em outro lugar e continua como é hoje.
- Mudar o desenho das telas.
- Mostrar na hora, em uma aba parada, o que foi feito na outra.

## Risco

- Dá para voltar o app para a versão de antes sem apagar treinos. O conserto não muda o banco da conta, e a versão de antes tem de continuar lendo o caderno do aparelho.
- Se a versão de antes voltar, o defeito das duas abas volta junto. Um treino que já foi apagado da conta não retorna com isso.
- Em um caso raro, um treino apagado pode reaparecer. Aí é só apagar de novo.
- Se a pessoa confirmar a saída e a internet não deixar subir, o que falta das duas abas é limpo do aparelho e não volta.
- Dá para desfazer: não.
- Mexe em: dados.

## O que a IA supôs

- Antes de guardar, a aba junta o que mudou nela com o que a outra já guardou. Nada some, nem o treino que ainda não subiu para a conta.
- Isso vale para treinos, registros, edições e ajustes.
- Se as duas abas mudarem a mesma coisa, vale a última que foi guardada, e só naquele item. O resto das duas abas fica.
- A aba velha mostra as novidades da outra quando a pessoa volta para ela ou quando ela guarda algo.
- Se a pessoa estiver escrevendo ou no meio de uma série, a aba espera para mostrar as novidades.
- Abra o app em duas abas. Na segunda, crie um treino e espere subir. Desligue a internet, mude um ajuste na primeira e feche as duas. Ligue a internet e abra o app de novo. O treino e o ajuste têm de estar lá.
- Abra a mesma conta em outro aparelho. O treino e o ajuste do passo anterior também têm de estar lá.
- Com as duas abas abertas, mude o nome do mesmo treino em uma e depois na outra. Veja que ficou o último nome guardado e que os outros treinos continuam lá.
- Mostrar na hora, em uma aba parada, o que foi feito na outra.
- Os testes à mão são feitos com uma conta de teste, para não arriscar treinos de verdade.
- Antes de testar, é preciso fechar todas as abas do app e abrir de novo. Uma aba aberta antes do conserto continua com o defeito até ser fechada.
- A proteção vale também quando a aba guarda o caderno sozinha, ao buscar novidades na conta, sem a pessoa mudar nada.
- O conserto vale também para mais de duas abas abertas no mesmo aparelho.
- A regra que já existe entre dois aparelhos continua como é hoje.
- Quando a pessoa termina de escrever ou acaba a série, a aba mostra as novidades que estavam esperando.
