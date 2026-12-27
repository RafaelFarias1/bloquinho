---
id: "impedir-que-o-app-perca-treinos"
repositorio: "bloquinho"
espera: []
versao: 1
risco: { da_para_desfazer: false, mexe_em: [dados] }
tela: { tem: false }
origem: { conversa: 4, mensagens: [1, 3, 4, 5, 6, 7, 8, 10] }
---

# Impedir que o app perca treinos

## Problema

- Se a memória do celular enche e o caderno guardado fica velho, o app acha que a pessoa apagou treinos e apaga também na conta.
- Se a conta sai sozinha, o app limpa o celular sem conferir se faltava enviar algum treino.
- Abrir a demonstração apaga o exercício que a pessoa estava fazendo.
- Abrir a demonstração pode levar para ela um caderno antigo, de antes da conta. Ele não vai mais para a conta de verdade.

## Como deve ficar

- Quando o app não sabe se a pessoa apagou um treino ou se o celular não conseguiu guardar, o treino fica na conta e volta para o celular.
- Se a conta sai sozinha com algo por enviar, o caderno fica guardado no celular, sem aparecer na tela. Quando a mesma conta entra de novo, o que faltava é enviado.
- Se outra conta entra no celular, ela não vê nem apaga o caderno guardado.
- Se a conta sai sozinha e não faltava enviar nada, o celular é limpo, como hoje.
- Se a conta sai sozinha no meio de um exercício, ele fica guardado e só a mesma conta consegue abrir. Se ela entrar de novo em até 3 horas, o exercício abre no ponto em que parou.
- Abrir a demonstração não apaga mais o exercício que a pessoa estava fazendo.
- A demonstração não leva mais o caderno de antes da conta. Ele continua podendo ir para a conta de verdade.
- Cada um dos quatro consertos tem um teste automático que falha sem ele.

## Desenho da tela

Sem tela.

## Como testar

1. No celular, entre na sua conta e comece um exercício. Veja em que ponto ele está.
2. Volta da demonstração para o app. O exercício deve continuar no mesmo ponto.
3. Veja o resultado dos testes automáticos. Deve haver pelo menos um para cada defeito, falhando sem o conserto e passando com ele.

## Fora do escopo

- Mudar as telas.
- Mudar o que acontece quando a própria pessoa toca em sair com treino por enviar. O aviso e a limpeza do celular continuam como hoje.
- Trazer de volta o caderno antigo que já foi parar na demonstração. O conserto só evita novos casos.

## Risco

- O app pode voltar para a versão anterior e continuar abrindo os treinos do celular, porque eles ficam no mesmo lugar e do mesmo jeito.
- Enquanto a versão anterior estiver no ar, os quatro defeitos voltam, inclusive o que pode apagar treinos na conta.
- Em casos raros, um treino que a pessoa apagou pode reaparecer. Aí é só apagar de novo.
- Se a conta sai sozinha com algo por enviar, os treinos continuam no celular até a pessoa entrar de novo. Quem tiver o celular na mão e souber mexer no navegador pode achar esses dados.
- Quem toca em sair e confirma, mesmo com o aviso, continua perdendo os treinos que não foram enviados.
- Dá para desfazer: não.
- Mexe em: dados.

## O que a IA supôs

- Sem terminar o exercício, abra a demonstração. Ela deve abrir sem mostrar o seu exercício.
- O exercício em andamento é guardado quando a conta sai sozinha mesmo que não falte enviar nenhum treino. Nesse caso, só o caderno é limpo.
- Passadas as 3 horas, o exercício em andamento não abre mais, como já acontece hoje.
- Se outra conta entrar no celular, ela também não apaga o exercício em andamento de quem saiu.
- Ao entrar de novo, o app espera os treinos chegarem da conta antes de decidir se reconhece o exercício em andamento.
- O caderno de antes da conta vai para a próxima conta de verdade que abrir no celular, que é a regra de hoje.
- Ao voltar para a versão anterior, a promessa vale para os treinos. Um exercício que estava no meio pode não abrir nela.
