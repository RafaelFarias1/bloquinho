---
id: "trocar-o-nome-e-o-icone-para-kilo-e-limpar-o"
repositorio: "bloquinho"
espera: []
versao: 5
risco: { da_para_desfazer: true, mexe_em: [acesso] }
tela: { tem: false }
origem: { conversa: 9, mensagens: [1, 3, 4, 5, 6, 7, 8, 10, 11, 14] }
---

# Trocar o nome e o ícone para Kilo e limpar o visual antigo

## Problema

- O app agora se chama Kilo, mas ainda falta pôr o nome e o ícone novos.
- Ainda há sobras do visual antigo, o do caderno, que precisam sair.

## Como deve ficar

- O nome Kilo aparece no título, na tela de início do celular e em todos os textos do app.
- O ícone novo, que já está pronto em docs/desenho/icones, entra no lugar do de hoje, com os mesmos nomes de arquivo.
- Nenhum texto que a pessoa lê fala mais em caderno ou caderneta.
- O aviso de conta criada vira "Conta criada! Bora treinar."
- A descrição do app vira "Kilo: seu parceiro de treino. Conta as séries e o descanso e diz quando subir o peso."
- A tela de abertura do app instalado fica verde escura, para todo mundo, no tema claro e no escuro.
- Ninguém perde treino, atividade nem conta, e ninguém precisa entrar de novo.
- Os nomes guardados que começam com bloquinho: não mudam, nem no aparelho nem na conta.
- O endereço do app, o nome do repositório e a identidade do app instalado (o id do manifesto) continuam iguais.
- Quem já instalou continua usando normalmente, mesmo com o ícone antigo. O ícone novo aparece para quem instalar daqui para a frente. O app não mostra aviso nenhum sobre a troca.
- Sai do código tudo que era do caderno e que nenhuma tela usa mais: cores, letras, animações e peças.
- Saem também DESIGN.md, PRODUCT.md e docs/etapas.md. Os desenhos em docs/desenho e as regras em docs/arquitetura.md ficam.
- No AGENTS.md e no docs/arquitetura.md saem só os trechos que falam do visual antigo e das etapas. Todas as outras regras ficam iguais, inclusive a que protege os nomes que começam com bloquinho:.
- O README passa a ser novo e curto.
- Nada muda no jeito de usar o app nem no visual das telas do Kilo, fora o acerto do kimono da última linha.
- O trabalho só começa depois que as outras telas, da etapa 3, estiverem prontas e juntadas.
- Este pedido só junta no ramo de teste. O construtor não põe nada no ar.
- No tema claro, o kimono branco do Kilo não some mais em cima do cartão branco: no cartão do dia, no Calendário, o contorno dele aparece inteiro. No tema escuro, nada muda.

## Desenho da tela

Sem tela.

## Como testar

1. No celular, abra a versão de teste com a sua conta já conectada. Veja que não precisa entrar de novo.
2. Procure seus treinos e atividades. Veja que estão todos lá.
3. Passe por todas as telas, no tema claro e no escuro. Veja que não aparece Bloquinho nem nada do caderno.
4. Crie uma conta de teste. Veja o aviso "Conta criada! Bora treinar."
5. Ponha o app na tela de início do celular. Veja o nome Kilo e o ícone novo.
6. Abra o app pelo ícone novo, de preferência no Android. Veja a tela de abertura verde escura com o ícone amarelo.

## Fora do escopo

- Mudar a configuração das contas ou o texto do e-mail do Esqueci a senha. Se ele falar em Bloquinho, o dono troca no painel do Supabase, o serviço que cuida das contas.
- Mostrar aviso para quem já instalou o app com o ícone antigo.
- Pôr o app no ar. Depois de conferido, as quatro etapas vão juntas para a main, por fora deste pedido.
- Mudar o endereço do app, o nome do repositório ou a identidade do app instalado.
- Mudar o jeito de usar o app ou o visual das telas do Kilo.

## Risco

- Se um nome que começa com bloquinho: mudar por engano, a pessoa pode perder treinos ou ter de entrar de novo. Por isso esses nomes ficam como estão.
- Quem já instalou pode continuar vendo o ícone antigo. Isso é esperado.
- Dá para desfazer: sim.
- Mexe em: acesso.

## O que a IA supôs

- Nenhum texto que a pessoa lê fala mais em caderno ou caderneta.
- Quem já instalou continua usando normalmente, mesmo com o ícone antigo. O ícone novo aparece para quem instalar daqui para a frente.
- No AGENTS.md e no docs/arquitetura.md saem só os trechos que falam do visual antigo e das etapas. Todas as outras regras ficam iguais, inclusive a que protege os nomes que começam com bloquinho:.
- O aviso de conta criada vira "Conta criada! Bora treinar."
- A descrição do app vira "Kilo: seu parceiro de treino. Conta as séries e o descanso e diz quando subir o peso."
- O app não mostra aviso nenhum sobre a troca do nome e do ícone.
- No celular, abra a versão de teste com a sua conta já conectada. Veja que não precisa entrar de novo.
- Procure seus treinos e atividades. Veja que estão todos lá.
- Passe por todas as telas, no tema claro e no escuro. Veja que não aparece Bloquinho nem nada do caderno.
- Crie uma conta de teste. Veja o aviso "Conta criada! Bora treinar."
- Ponha o app na tela de início do celular. Veja o nome Kilo e o ícone novo.
- Mostrar aviso para quem já instalou o app com o ícone antigo.
- Quem já instalou pode continuar vendo o ícone antigo. Isso é esperado.
- Dá para voltar atrás no código, porque o histórico do repositório guarda o que for apagado. O dono não falou disso.
- O azul do caderno também sai da barra do topo do celular. Nas telas do Kilo, ela continua seguindo o fundo verde de cada tema.
- A parte interna do código chamada caderno, que guarda os treinos, fica como está. Ela está em uso e ninguém a vê.
- O nome interno que começa com bloquinho- também fica. Com ele, quem tem a versão antiga guardada no celular recebe a nova.
- O e-mail de mentira da demonstração deixa de usar o nome Bloquinho, se ele aparecer para a pessoa.
- Os testes automáticos que conferem textos trocados são acertados junto. O teste que cobra a organização do código não muda.
