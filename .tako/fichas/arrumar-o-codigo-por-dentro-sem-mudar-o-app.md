---
id: "arrumar-o-codigo-por-dentro-sem-mudar-o-app"
repositorio: "bloquinho"
espera: []
versao: 2
risco: { da_para_desfazer: false, mexe_em: [acesso, dados] }
tela: { tem: false }
origem: { conversa: 3, mensagens: [1, 3, 4, 5, 6, 7, 9, 11] }
---

# Arrumar o código por dentro sem mudar o app

## Problema

- O código do app precisa de arrumação por dentro. É a etapa 1 do arquivo docs/etapas.md.

## Como deve ficar

- Para quem usa, o app continua igual: mesmas telas, mesmos treinos anotados e mesma forma de entrar.
- O código fica organizado como pedem a etapa 1, o AGENTS.md e o docs/arquitetura.md.
- O app abre na hora com a versão que já tem e busca a nova inteira por trás. A nova aparece na próxima vez que a pessoa abrir.
- O app nunca recarrega sozinho no meio do treino.
- A troca de treinos entre o aparelho e a conta ganha testes automáticos, que não usam contas reais.
- Cada defeito antigo achado no caminho vai para uma lista, que o dono recebe no fim para virar outro pedido.
- No README, só se corrige o que ficar errado sobre as pastas e a troca de versão.
- A versão arrumada só vai ao ar para todos depois que o dono testar em um endereço separado.

## Desenho da tela

Sem tela.

## Como testar

1. No celular, abra a demonstração no endereço separado. Faça um treino até o fim e abra o calendário, o histórico, a edição do treino e a Conta. Compare com o app de hoje: tudo deve estar igual.
2. Ainda no endereço separado, crie uma conta só de teste, anote um treino, saia e entre de novo. O treino deve continuar lá.
3. No mesmo endereço, abra o app sem internet. Ele deve abrir normalmente.
4. Só se a conta de teste deu certo, entre na sua conta de verdade no endereço separado. Os treinos antigos devem estar lá.
5. Depois que a versão for ao ar, abra com internet o app que você já usa. Você deve continuar conectado e com os seus treinos.

## Fora do escopo

- Consertar agora os defeitos antigos que aparecerem.
- O visual do Kilo.
- Mudar o nome, o ícone ou os textos das telas.
- Funções novas.
- Mudar a conta que sobe ou baixa o peso.
- Mexer no banco de dados ou na configuração de entrada.
- O README novo, que fica para a etapa 4.

## Risco

- Se algo der errado, o app inteiro volta para a versão de hoje, de uma vez. Os treinos anotados nesse meio tempo continuam valendo.
- Ao abrir a sua conta de verdade, o app pode gravar e apagar treinos nela. Por isso, a conta de teste vem antes.
- A conta de teste fica guardada no mesmo banco das contas reais.
- Dá para desfazer: não.
- Mexe em: acesso, dados.

## O que a IA supôs

- O app abre na hora com a versão que já tem e busca a nova inteira por trás. A nova aparece na próxima vez que a pessoa abrir.
- O app nunca recarrega sozinho no meio do treino.
- Cada defeito antigo achado no caminho vai para uma lista, que o dono recebe no fim para virar outro pedido.
- No README, só se corrige o que ficar errado sobre as pastas e a troca de versão.
- Os textos das telas, o nome e o ícone não mudam.
- Consertar agora os defeitos antigos que aparecerem.
- O visual do Kilo.
- Mudar o nome, o ícone ou os textos das telas.
- Funções novas.
- Mudar a conta que sobe ou baixa o peso.
- Mexer no banco de dados ou na configuração de entrada.
- O README novo, que fica para a etapa 4.
- Se algo der errado, o app inteiro volta para a versão de hoje, de uma vez. Os treinos anotados nesse meio tempo continuam valendo.
- O que incomoda hoje é que quase todo o app está em um arquivo só, com 1.893 linhas. Isso atrapalha quem mexe no código, não quem usa o app.
- Voltar para a versão de hoje não recupera um treino que um erro tenha apagado da conta. O app também não tem botão para guardar uma cópia dos treinos.
- Na primeira troca, quem já usa o app e abrir com internet deve ver a versão arrumada na mesma hora. A regra da abertura seguinte vale das próximas versões em diante.
- O defeito da demonstração, que esquece o exercício em andamento, continua no app e entra na lista. Não abra a demonstração no mesmo endereço e navegador em que você tem um exercício em andamento.
- As animações do caderno, como o lápis e a borracha, também mudam de pasta e continuam iguais na tela.
- O link de "esqueci a senha" não serve para conferir a versão nova no endereço separado. A configuração dele não muda neste pedido.
- Para testar sem internet, abra antes o endereço separado uma vez com internet, para o celular guardar o app.
- Saia da conta de teste com internet. Sem ela, um treino que ainda não subiu para a conta pode se perder.
