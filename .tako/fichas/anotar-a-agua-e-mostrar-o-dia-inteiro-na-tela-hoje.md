---
id: "anotar-a-agua-e-mostrar-o-dia-inteiro-na-tela-hoje"
repositorio: "bloquinho"
espera: []
versao: 4
risco: { da_para_desfazer: false, mexe_em: [dados] }
tela: { tem: false }
origem: { conversa: 13, mensagens: [1, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 21] }
---

# Anotar a água e mostrar o dia inteiro na tela Hoje

## Problema

- Quem usa o app ainda não tem a ajuda do Kilo com a água.
- A tela Hoje não mostra o dia inteiro da pessoa.
- Em celular bem estreito, de 320 de largura, a bolinha do sábado sai da tela Hoje.

## Como deve ficar

- A pessoa anota os copos de água do dia. O ponto de partida é 8 copos de 250 ml. Cada pessoa escolhe a sua meta, de 4 a 16 copos. A meta nova vale de hoje em diante, e os dias passados ficam com a meta que tinham.
- Dá para anotar até 24 copos por dia, com qualquer meta. Se a soma de dois aparelhos passar de 24, o app mostra o total de verdade. O dia vira à meia-noite do celular. Dá para ver e corrigir só o dia de ontem, e não os mais antigos. A água funciona sem internet e em duas abas abertas, e nada anotado se perde.
- O que foi anotado em aparelhos diferentes é somado. Dois copos no celular e um no tablet viram três quando os dois se conectam. Tirar um copo também conta nos dois, e o total nunca fica abaixo de zero.
- Os copos ficam guardados na conta de cada pessoa. Só ela vê e muda os dela. O banco ganha uma tabela nova, só para os cuidados do dia, com uma linha por pessoa e por dia. Ela já tem lugar para água, comida, sono e hábitos. Nenhuma tabela de hoje muda.
- O arquivo da mudança do banco entra em supabase/migrations. Quem aplica no banco de verdade é o dono, depois. Enquanto a tabela não existir na nuvem, o app guarda a água no aparelho e continua levando os treinos para a conta como hoje.
- A Água começa ligada para todos. Quem desliga deixa de vê-la na tela Hoje, mas nada é apagado. Ao ligar de novo, os copos e a meta voltam como estavam.
- Se a pessoa sai da conta com copos que não subiram, eles ficam no aparelho, separados para aquela conta. Outra conta não os vê. Quando a mesma pessoa entra de novo ali, eles voltam e sobem assim que der.
- Ao sair da conta, os treinos continuam como hoje, com o mesmo aviso antes. Uma atividade anotada em "Mais", como jiu-jitsu, não vale como o treino do dia. Ela continua no calendário, e a tela Hoje segue oferecendo o treino. Este pedido conta com a meta em meses e com os temas Noite e Céu prontos antes.
- As telas e os movimentos copiam os desenhos de docs/desenho/telas, como explica o docs/desenho/LEIA.md: K-Dia, K-DiaManha, K-DiaCompleto, K-Agua, K-AguaMeta, K-Cuidados e M-Agua. Para a água, há também o C-Agua no tema Céu e o N-Agua no tema Noite.
- A tela Hoje abre como no K-Dia. Embaixo do treino fica a fileira de cuidados, só com Água e "Mais". "Mais" abre a tela de outras atividades que já existe.
- Rolando para baixo da fileira, a pessoa encontra os dias da semana, os outros treinos, "Novo treino" e "Entender as técnicas", como são hoje. Em celular de 320 de largura, a bolinha do sábado aparece inteira na tela Hoje. Ali também cabem, sem quebrar palavra nem encostar na borda, os botões do alto da tela Hoje e das telas da meta.
- A tela da manhã, com "Primeiro copo", aparece até o meio-dia, se a Água está ligada, nenhum copo foi anotado, nenhum treino está aberto e nenhum foi feito no dia. Ela só aparece para quem já tem treino. Na tela da manhã, "Bebi!" anota um copo ali mesmo, e o treino do dia aparece na hora. Quem quiser treinar antes acha o treino logo abaixo da fileira.
- "Dia completo" aparece quando a pessoa fez um treino da lista no dia e bateu a meta de copos. O texto cita só o que está ligado: "Treino e água." No "Dia completo", "Ver a semana" abre o calendário de hoje, e o resultado do treino continua a um toque.
- Se o treino foi feito e falta água, fica a tela de treino feito, com a fileira de cuidados. Com a Água desligada, fica sempre a tela de treino feito.
- Quem ainda não montou treino vê a tela de boas-vindas de sempre, com a fileira logo abaixo de "Montar meu treino". Na tela da água, "Bebi um copo" soma um, a garrafa soma dois, e dá para tirar um. A água sobe e o Kilo boia.
- A água chega ao alto quando a pessoa bate a meta, e as falas do Kilo acompanham a meta dela. Depois disso o número continua subindo. Em 24, os botões de somar param, sem bronca.
- "De 8 copos" é um botão. Ele abre uma folha de baixo com menos e mais, de 4 a 16 copos. A folha diz que 8 é só um ponto de partida. O botão "Ontem", no alto da tela da água, abre os copos e a meta de ontem, com os mesmos botões de somar e tirar. O título muda para "Água de ontem", e o botão "Hoje" volta.
- O Kilo aparece com sede só na tela da água de hoje, a partir das 15 horas, se a pessoa bebeu menos da metade da meta. Ao chegar à metade, ele volta a boiar. Na tela Hoje, ele continua falando do treino.
- A aba Conta abre a K-Cuidados. Nela aparecem Treino, sempre ligado e sem chave, e Água, com a chave de ligar e desligar. Na K-Cuidados, "Escolher o tema" abre os temas. "Minha conta" abre a tela Conta de hoje, com tudo o que ela já tem.
- Três endereços de demonstração abrem no ponto certo a qualquer hora: a manhã sem nenhum copo, o dia com a água pela metade e o dia a um copo de ficar completo.

## Desenho da tela

Sem tela.

## Como testar

1. No celular, abra a demonstração da manhã e toque em "Bebi!". Veja um copo anotado e o treino do dia aparecer na hora. Role para baixo e veja os dias da semana, os outros treinos e os dois botões. Num celular de 320 de largura, veja o sábado inteiro.
2. Abra a demonstração com a água pela metade e entre na tela da água. Some um copo, some a garrafa e tire um. Veja o número e a água mudarem. Troque a meta em "de 8 copos". Toque em "Ontem", veja o título "Água de ontem", corrija os copos e volte por "Hoje".
3. Abra a demonstração a um copo de ficar completo e anote o copo que falta. Na tela Hoje, veja "Dia completo" com o texto "Treino e água." Toque em "Ver a semana" e veja o calendário.
4. Na sua conta, toque na aba Conta e desligue a Água. Veja que ela sumiu da tela Hoje. Ligue de novo e veja os copos e a meta como estavam.
5. Na sua conta, anote copos sem internet e em duas abas abertas. Veja que nenhum copo se perdeu e que os treinos continuam subindo para a conta.
6. Depois de aplicar a tabela nova no banco, anote dois copos no celular e um em outro aparelho, no mesmo dia. Conecte os dois e veja três copos a mais em ambos.

## Fora do escopo

- Comida, sono e hábitos. Eles não aparecem na tela Hoje nem na K-Cuidados.
- Aviso no celular.
- Conselho de saúde.
- O botão "Meus treinos" na K-Cuidados.
- Abrir a água de dias mais antigos que ontem.

## Risco

- Se um dia a novidade sair do app, os copos continuam guardados na conta.
- Juntar mal o que veio de dois aparelhos ou de duas abas pode perder copos ou contar em dobro. O certo é somar tudo, sem perder nada.
- Enquanto o dono não aplicar a tabela nova, a água fica só no aparelho. Isso não pode atrapalhar a subida dos treinos.
- Os copos que não subiram ficam no aparelho mesmo depois de sair da conta. Se a separação por conta falhar, outra pessoa pode vê-los.
- A tabela nova guarda dado pessoal. Cada pessoa só pode ver e mexer no que é dela.
- A tela Hoje muda bastante. Nada do que ela faz hoje pode sumir.
- Dá para desfazer: não.
- Mexe em: dados.

## O que a IA supôs

- Dá para anotar até 24 copos por dia, com qualquer meta. Se a soma de dois aparelhos passar de 24, o app mostra o total de verdade.
- Rolando para baixo da fileira, a pessoa encontra os dias da semana, os outros treinos, "Novo treino" e "Entender as técnicas", como são hoje.
- A tela da manhã, com "Primeiro copo", aparece até o meio-dia, se a Água está ligada, nenhum copo foi anotado, nenhum treino está aberto e nenhum foi feito no dia. Ela só aparece para quem já tem treino.
- Na tela da manhã, "Bebi!" anota um copo ali mesmo, e o treino do dia aparece na hora. Quem quiser treinar antes acha o treino logo abaixo da fileira.
- No "Dia completo", "Ver a semana" abre o calendário de hoje, e o resultado do treino continua a um toque.
- Se o treino foi feito e falta água, fica a tela de treino feito, com a fileira de cuidados. Com a Água desligada, fica sempre a tela de treino feito.
- Quem ainda não montou treino vê a tela de boas-vindas de sempre, com a fileira logo abaixo de "Montar meu treino".
- A água chega ao alto quando a pessoa bate a meta, e as falas do Kilo acompanham a meta dela. Depois disso o número continua subindo. Em 24, os botões de somar param, sem bronca.
- "De 8 copos" é um botão. Ele abre uma folha de baixo com menos e mais, de 4 a 16 copos. A folha diz que 8 é só um ponto de partida.
- O botão "Ontem", no alto da tela da água, abre os copos e a meta de ontem, com os mesmos botões de somar e tirar. O título muda para "Água de ontem", e o botão "Hoje" volta.
- O Kilo aparece com sede só na tela da água de hoje, a partir das 15 horas, se a pessoa bebeu menos da metade da meta. Ao chegar à metade, ele volta a boiar. Na tela Hoje, ele continua falando do treino.
- A aba Conta abre a K-Cuidados. Nela aparecem Treino, sempre ligado e sem chave, e Água, com a chave de ligar e desligar.
- Na K-Cuidados, "Escolher o tema" abre os temas. "Minha conta" abre a tela Conta de hoje, com tudo o que ela já tem.
- Três endereços de demonstração abrem no ponto certo a qualquer hora: a manhã sem nenhum copo, o dia com a água pela metade e o dia a um copo de ficar completo.
- Abra a demonstração a um copo de ficar completo e anote o copo que falta. Na tela Hoje, veja "Dia completo" com o texto "Treino e água." Toque em "Ver a semana" e veja o calendário.
- O botão "Meus treinos" na K-Cuidados.
- Abrir a água de dias mais antigos que ontem.
- A chave da Água e a meta de copos sobem para a conta e valem em todos os aparelhos, como as outras preferências. Se dois aparelhos mudarem uma delas, vale a última mudança.
- Se ontem não tem nada anotado, a tela de ontem mostra zero copos. Se não havia meta guardada para ontem, mostra 8.
- Na tela de ontem, a meta aparece, mas não pode ser mudada.
- Com 23 copos, a garrafa soma só um, para parar em 24.
- Com a Água desligada, a fileira de cuidados continua com "Mais".
- Se a pessoa tira um copo e fica abaixo da meta, "Dia completo" volta a ser a tela de treino feito.
- Copos que não subiram não fazem aparecer o aviso ao sair da conta, porque eles ficam guardados no aparelho.
- As demonstrações usam dados de exemplo e não mexem na conta de ninguém, como as que já existem.
