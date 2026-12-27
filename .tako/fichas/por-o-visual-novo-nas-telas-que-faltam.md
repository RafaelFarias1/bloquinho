---
id: "por-o-visual-novo-nas-telas-que-faltam"
repositorio: "bloquinho"
espera: []
versao: 3
risco: { da_para_desfazer: false, mexe_em: [acesso, dados] }
tela: { tem: false }
origem: { conversa: 8, mensagens: [1, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 16, 17] }
---

# Pôr o visual novo nas telas que faltam

## Problema

- Dez telas ainda não têm o visual novo: Calendário, Outra atividade, Jiu-jitsu, Histórico, Editar, Conta, Técnicas, Entrar, Esqueci a senha e Pôr na tela do celular.

## Como deve ficar

- As dez telas ganham o visual novo, copiado dos desenhos de docs/desenho.
- Nada do que o app faz hoje some. Botão que existe hoje e não aparece no desenho continua, com o visual novo.
- A pessoa pode corrigir uma atividade já anotada. Dá para mudar tudo, menos o dia. A anotação nova fica no lugar da antiga, no aparelho e na conta, e a antiga não fica guardada.
- O gráfico do Histórico passa a mostrar o peso mais alto de cada treino. Exercício sem peso continua com as repetições, e cardio continua com os minutos.
- A pessoa continua escolhendo a carga na primeira vez que faz o exercício. Depois o app sugere, como hoje.
- O visual novo só vai ao ar junto com a etapa 4. Até lá, quem usa o app não vê mudança nenhuma.
- Todas as telas: letra de 17 para cima, botão de 44 para cima, claro e escuro, e nenhum movimento para quem pede menos movimento.
- Calendário: o dia ganha a cor do treino. Com dois treinos, vale a cor do último. Um pontinho avisa que tem mais coisa, e tocar no dia mostra tudo.
- Calendário: o botão Corrigir abre a mesma ficha da atividade, já preenchida. O botão de apagar continua e pede um segundo toque.
- Histórico: aparecem os três últimos treinos e um botão Ver todos. Tocar em um treino abre uma folha de baixo com os detalhes e o botão Apagar, que pede um segundo toque. As repetições de cada treino seguem na lista logo abaixo do gráfico.
- Histórico: a cor do ponto mostra o resultado do dia. A legenda diz: verde, sobe na próxima. Amarelo, repete o peso. Laranja, baixa. No cardio, verde é meta batida e amarelo é meta não batida. Em exercício sem peso, a legenda diz: fechou tudo, quase ou pesou.
- Histórico: o último ponto do gráfico fica maior. O Kilo diz quantos quilos a pessoa subiu e em quanto tempo, só quando o peso subiu do primeiro para o último ponto do gráfico. O gráfico mostra até dez treinos. Nos outros casos, o Kilo aparece sem essa frase.
- Editar: um exercício fica aberto por vez. Tocar em outro abre esse e fecha o anterior. Cada um tem setas para subir e descer.
- Editar: os números mudam pelos botões de menos e mais. Tocar no número ainda deixa escrever.
- Técnicas mostra três explicações e um botão Ver as outras técnicas. Nenhuma explicação some.
- Esqueci a senha, escolher a senha nova e o aviso de conferir o e-mail não têm desenho: são montadas com as mesmas peças das outras telas.
- Onde o desenho escreve Kilo como nome do app, continua Bloquinho até a etapa 4. O personagem Kilo aparece nas telas.
- Yoga, Alongamento, os outros golpes, o campo de outro golpe, a faixa de repetições, o campo de celular ao criar conta, O que aprendi hoje e a nota das atividades não estão todos nos desenhos, mas continuam.
- Pôr na tela do celular continua com três versões: iPhone, Android e computador.

## Desenho da tela

Sem tela.

## Como testar

1. No celular, abra a demonstração e passe por todas as telas da lista, no claro e no escuro. Veja o visual novo em todas.
2. No Calendário, toque em um dia com atividade e em Corrigir. Mude algo e salve. Veja a anotação nova no lugar da antiga, no mesmo dia.
3. No Histórico de um exercício com peso, veja o gráfico com o peso mais alto de cada treino e a legenda das cores.
4. No Histórico, veja os três últimos treinos e toque em Ver todos. Abra um treino e toque em Apagar. Veja que ele pede um segundo toque antes de apagar.
5. Em Editar, abra um exercício e depois outro. Veja o primeiro fechar. Use as setas e os botões de menos e mais, e veja a ordem e os números mudarem.
6. Na versão de teste, crie uma conta, saia, entre de novo e use Esqueci a senha. Veja cada parte funcionar com o visual novo.

## Fora do escopo

- Trocar o nome e o ícone do app. Isso é da etapa 4.
- Pôr o visual novo no ar antes da etapa 4.
- O campo de peso na tela Editar.
- Mudar o dia de uma atividade ao corrigir.
- Mudar o jeito de guardar treinos, atividades e contas.

## Risco

- Dá para voltar ao visual antigo sem perder treinos, atividades nem contas.
- O que a pessoa corrigiu ou apagou no visual novo não volta, mesmo que o app volte ao visual antigo.
- Ao corrigir uma atividade, a versão antiga não fica guardada.
- Nenhum treino, atividade ou conta pode se perder com a mudança.
- Entrar, criar conta, sair e Esqueci a senha só o dono testa, na versão de teste. A IA confere essas telas com um servidor de mentira. Ela não cria conta, não entra em conta nenhuma e não mexe na conta de verdade.
- Dá para desfazer: não.
- Mexe em: acesso, dados.

## O que a IA supôs

- O gráfico do Histórico passa a mostrar o peso mais alto de cada treino. Exercício sem peso continua com as repetições, e cardio continua com os minutos.
- A pessoa continua escolhendo a carga na primeira vez que faz o exercício. Depois o app sugere, como hoje.
- Calendário: o dia ganha a cor do treino. Com dois treinos, vale a cor do último. Um pontinho avisa que tem mais coisa, e tocar no dia mostra tudo.
- Histórico: as repetições de cada treino seguem na lista logo abaixo do gráfico.
- Histórico: o último ponto do gráfico fica maior.
- Histórico: o Kilo diz quantos quilos a pessoa subiu e em quanto tempo, só quando o peso subiu do primeiro para o último ponto do gráfico. O gráfico mostra até dez treinos. Nos outros casos, o Kilo aparece sem essa frase.
- Editar: um exercício fica aberto por vez. Tocar em outro abre esse e fecha o anterior. Cada um tem setas para subir e descer.
- Editar: os números mudam pelos botões de menos e mais. Tocar no número ainda deixa escrever.
- Em Editar, abra um exercício e depois outro. Veja o primeiro fechar. Use as setas e os botões de menos e mais, e veja a ordem e os números mudarem.
- O campo de peso na tela Editar.
- Esqueci a senha, a tela de escolher a senha nova e o aviso de conferir o e-mail não têm desenho. Elas são montadas com as mesmas peças das outras telas.
- O personagem Kilo aparece nas telas, mas onde o desenho escreve o nome do app como Kilo continua Bloquinho até a etapa 4.
- Yoga, Alongamento, os outros golpes, o campo de outro golpe, a faixa de repetições e o campo de celular ao criar conta não estão nos desenhos, mas continuam.
- O campo "O que aprendi hoje", do jiu-jitsu, e a nota das outras atividades também continuam.
- Técnicas mostra três explicações e um botão Ver as outras técnicas, como no desenho. Nenhuma explicação some.
- A explicação das técnicas passa a abrir pela tela Hoje e também pela Conta.
- Pôr na tela do celular continua com três versões: iPhone, Android e computador.
- Em Editar, os botões Apagar treino, Apagar exercício e Pronto continuam. Apagar ainda pede um segundo toque.
- No Calendário, um dia que só tem atividade, sem treino, ganha a cor que o desenho dá para a atividade.
- O botão Corrigir vale para as atividades e o jiu-jitsu. Os treinos continuam só com a opção de apagar.
