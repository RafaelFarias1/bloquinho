---
id: "anotar-o-sono-e-ajudar-a-pessoa-a-deitar-na-hora"
repositorio: "bloquinho"
espera: []
versao: 6
risco: { da_para_desfazer: false, mexe_em: [dados] }
tela: { tem: false }
origem: { conversa: 14, mensagens: [1, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 24, 25, 26, 28, 29, 30] }
---

# Anotar o sono e ajudar a pessoa a deitar na hora

## Problema

- Quem usa o app ainda não tem a ajuda do Kilo com o sono.

## Como deve ficar

- Este pedido só começa depois que o da água estiver construído. O sono usa a tabela dos cuidados do dia que vem com a água. O banco não muda. As telas e os movimentos copiam os desenhos de docs/desenho/telas, como explica o docs/desenho/LEIA.md: K-DiaNoite, K-Sono, K-Dormindo, K-Acordei, K-Respira e M-Sono.
- O Sono entra na fileira de cuidados da tela Hoje e na tela Cuidados, como a água. Começa ligado para todos, com acordar às 7:00. Quem desliga deixa de ver o Sono e a tela Hoje de noite, mas nada é apagado.
- A pessoa diz a hora em que quer acordar e vê quantas horas de sono dá. O app lembra dessa hora. “Vou dormir” marca a hora. “Acordei!” fecha a conta e pergunta como acordou: Novo, Normal ou Moído. Responder não é obrigatório.
- A meta de sono começa em 7 horas e a pessoa muda. Ela calcula a hora de deitar, enche o desenho do Sono na fileira e faz o Kilo dizer “Pouquinho… deita já!” quando o sono que resta é menor que ela. Quem dorme menos não leva bronca. A meta nova vale de hoje em diante, e cada noite guarda a meta que valia nela.
- A noite conta no dia em que a pessoa acorda, e dormir de tarde soma no mesmo dia. O sono não mexe no foguinho nem na meta. Com o Sono ligado, o “Dia completo” pede também uma noite anotada no dia, com qualquer número de horas: dormir pouco não tira a festa.
- “Já dormi” anota uma noite ou um cochilo esquecido dos últimos 7 dias. Nesse prazo, a pessoa também corrige ou apaga o que anotou. O que foi apagado não volta. Cada sono pode ter até 24 horas. O app não aceita hora que ainda não chegou, nem acordar antes de deitar. Ele explica o erro com calma e não apaga o que a pessoa preencheu.
- Se a mesma noite for anotada duas vezes, com horas que se cruzam, as duas ficam na lista, e o tempo repetido conta uma vez só no total do dia. A pessoa apaga a que sobrou, se quiser. Se corrigir a mesma noite em dois aparelhos, vale a última correção.
- Com internet, os aparelhos da mesma conta se acompanham, e dá para tocar em “Acordei!” em qualquer um. Se tocar nos dois sem internet, continua sendo uma noite só, e vale a última resposta. O mesmo vale para duas abas. Acerte junto a água: hoje, com o app aberto em duas janelas, a que está na frente fica com o número velho de copos quando a outra guarda.
- Funciona sem internet, em duas abas abertas e nos quatro temas, e nada anotado se perde. O sono fica na conta, e só a própria pessoa vê e muda. O que não subiu antes de ela sair da conta fica no aparelho, separado para aquela conta.
- Três endereços de demonstração abrem no ponto certo a qualquer hora: a tela Hoje de noite, a tela Dormindo antes da hora de acordar e a noite em que faltou o “Acordei!”.
- Hoje de noite: aparece uma hora antes da hora de deitar, que é a hora de acordar menos a meta. Fica até “Vou dormir” ou a hora de acordar. Depois do “Acordei!” de manhã, não volta naquela noite. Com treino em andamento, a tela não muda.
- Hoje de noite: entra no lugar do “Dia completo”, do treino feito e da tela da manhã. O resultado do treino continua a um toque. Se o treino não foi feito, ele fica logo abaixo.
- Hoje de noite: o Kilo só diz “Dia cheio! Só falta dormir.” se o dia está completo. Senão, diz “Tô com um sono…”. O cartão mostra a hora de acordar e a meta da pessoa. Na fileira de cuidados, o Sono mostra as horas dormidas.
- Sono: mostra a hora de acordar, as horas de sono e os botões “Vou dormir”, “Respirar antes” e “Já dormi”. O botão “Meta: 7 horas” muda de meia em meia hora, de 4 a 12 horas. A frase “Eu não desperto. Ponha o alarme do celular.” aparece sempre: na tela Sono, perto da hora de acordar, e na tela Dormindo, logo abaixo da hora grande.
- Sono: abaixo dos botões fica a lista dos últimos 7 dias. Tocar em uma noite ou cochilo deixa mudar a hora de deitar, a hora de acordar e como acordou. Ali também dá para apagar, com um segundo toque para confirmar.
- Cochilo: a tela Sono vira cochilo se faltam mais de 12 horas para acordar e ainda não é horário da Hoje de noite. Sugere acordar em 30 minutos, com menos e mais, sem trocar a hora da noite. O Kilo não diz “Pouquinho… deita já!”.
- Dormindo: aparece ao abrir o app antes da hora de acordar, com o botão “Acordei!”. Embaixo, o botão menor “Ainda não vou dormir” desfaz a marca, não anota nada e volta para a tela Sono.
- Se faltou o “Acordei!” e passou da hora, o app pergunta “A que horas você acordou?”, sem hora preenchida. Há “Acordei agora”, escolher a hora ou “Não lembro”, que guarda só a hora de deitar para completar depois. Após 24 horas, “Acordei agora” some, e ela escolhe também o dia.
- Acordei: a tela abre sem nada marcado. Se a pessoa tocar em “Bom dia!” sem escolher, a noite fica só com as horas. Depois, ela pode dizer como acordou na lista da tela Sono. Já dormi: a pessoa escolhe o dia em que acordou, a hora de deitar e a hora de acordar, sem hora inventada pelo app. Depois vê o total e diz como acordou, se quiser.
- Respirar: a pausa com o Kilo dura 1 minuto, sem som, com a tela do celular acesa. No fim aparece “Pronto!”, e nada muda sozinho. “Tô melhor” funciona a qualquer momento e volta para a tela Sono. A pausa não fica anotada.

## Desenho da tela

Sem tela.

## Como testar

1. Abra a demonstração da tela Hoje de noite. Veja o cartão com a hora de acordar e a meta. Entre na tela Sono, mude a hora e a meta, e veja as horas de sono mudarem. Veja a frase “Eu não desperto. Ponha o alarme do celular.” Toque em “Respirar antes”, espere o “Pronto!” e volte por “Tô melhor”.
2. Abra a demonstração da tela Dormindo. Veja a frase do alarme. Toque em “Ainda não vou dormir” e veja a tela Sono, sem nada anotado. Abra a demonstração de novo, toque em “Acordei!” e veja a tela Acordei sem nada marcado. Toque em “Bom dia!” e veja a noite na lista, só com as horas.
3. Abra a demonstração em que faltou o “Acordei!”. Veja a pergunta “A que horas você acordou?”, sem hora preenchida. Toque em “Não lembro” e veja a noite na lista, sem total de horas. Toque nela, complete a hora e veja o total.
4. Nas demonstrações, faça um cochilo e veja a tela sugerir acordar em 30 minutos. Em “Já dormi”, anote uma noite de outro dia e veja o total. Ponha uma hora que ainda não chegou e veja o app explicar o erro sem apagar o que você preencheu. Na lista, corrija uma noite e apague outra com dois toques.
5. Na sua conta, anote uma noite sem internet, com duas abas abertas. Veja que as duas abas mostram uma noite só e que nada se perdeu.
6. Na sua conta, desligue o Sono na tela Cuidados e veja que ele sumiu da tela Hoje. Ligue de novo e veja que nada foi apagado. Depois, olhe as telas do sono nos quatro temas.

## Fora do escopo

- O Kilo cansado na tela Hoje quando a pessoa dormiu pouco (desenho K-DiaCansado).
- O sono no Calendário (desenhos K-Semana e K-Mes).
- Alarme ou aviso no celular.
- Medir o sono sozinho.
- Qualquer conselho de saúde.
- Mudar o treino sugerido por causa do sono.

## Risco

- Alguém pode achar que o app desperta e perder a hora. Por isso o aviso aparece sempre nas duas telas.
- A noite ou o cochilo que a pessoa apagar da conta não volta.
- Se um dia o sono sair do app, a tela some, mas o que foi anotado continua guardado na conta.
- O que ainda não subiu fica no aparelho mesmo depois de a pessoa sair da conta. Se a separação por conta falhar, outra pessoa pode ver.
- O sono é dado pessoal. Só a própria pessoa pode ver e mudar o dela.
- Juntar mal dois aparelhos ou duas abas pode perder uma noite ou contar o tempo em dobro.
- Dá para desfazer: não.
- Mexe em: dados.

## O que a IA supôs

- Com internet, os aparelhos da mesma conta se acompanham, e dá para tocar em “Acordei!” em qualquer um. Se tocar nos dois sem internet, continua sendo uma noite só, e vale a última resposta. O mesmo vale para duas abas.
- Hoje de noite: aparece uma hora antes da hora de deitar, que é a hora de acordar menos a meta. Fica até “Vou dormir” ou a hora de acordar. Depois do “Acordei!” de manhã, não volta naquela noite. Com treino em andamento, a tela não muda.
- Hoje de noite: entra no lugar do “Dia completo”, do treino feito e da tela da manhã. O resultado do treino continua a um toque. Se o treino não foi feito, ele fica logo abaixo.
- Hoje de noite: o Kilo só diz “Dia cheio! Só falta dormir.” se o dia está completo. Senão, diz “Tô com um sono…”. O cartão mostra a hora de acordar e a meta da pessoa. Na fileira de cuidados, o Sono mostra as horas dormidas.
- A frase “Eu não desperto. Ponha o alarme do celular.” aparece sempre: na tela Sono, perto da hora de acordar, e na tela Dormindo, logo abaixo da hora grande.
- Cochilo: a tela Sono vira cochilo se faltam mais de 12 horas para acordar e ainda não é horário da Hoje de noite. Sugere acordar em 30 minutos, com menos e mais, sem trocar a hora da noite. O Kilo não diz “Pouquinho… deita já!”.
- Dormindo: aparece ao abrir o app antes da hora de acordar, com o botão “Acordei!”. Embaixo, o botão menor “Ainda não vou dormir” desfaz a marca, não anota nada e volta para a tela Sono.
- Acordei: a tela abre sem nada marcado. Se a pessoa tocar em “Bom dia!” sem escolher, a noite fica só com as horas. Depois, ela pode dizer como acordou na lista da tela Sono.
- Já dormi: a pessoa escolhe o dia em que acordou, a hora de deitar e a hora de acordar, sem hora inventada pelo app. Depois vê o total e diz como acordou, se quiser.
- O Kilo cansado na tela Hoje quando a pessoa dormiu pouco (desenho K-DiaCansado).
- O sono no Calendário (desenhos K-Semana e K-Mes).
- Medir o sono sozinho.
- Qualquer conselho de saúde.
- Mudar o treino sugerido por causa do sono.
- A hora de acordar, a meta e a chave do Sono sobem para a conta e valem em todos os aparelhos, como na água. Se dois aparelhos mudarem uma delas, vale a última mudança.
- A meta de sono nova vale de hoje em diante. Os dias passados não mudam.
- A hora de acordar muda de 15 em 15 minutos, como no desenho. No cochilo, o passo é menor, de 5 em 5 minutos.
- Um sono que passa da meia-noite soma inteiro no dia em que a pessoa acordou, sem ser dividido entre dois dias.
- A noite sem hora de acordar, marcada com “Não lembro”, aparece na lista no dia em que a pessoa deitou. Ela soma zero até ser completada.
- Os horários seguem o relógio do celular.
- Se a pessoa desligar o Sono com uma noite aberta, a tela Dormindo e a pergunta também somem. Ao ligar de novo, a noite aberta volta.
- Se a mesma noite for corrigida em um aparelho e apagada em outro, ela fica apagada.
- Quem ainda não montou treino também vê a tela Hoje de noite, com “Montar meu treino” logo abaixo.
- Se o celular não deixar o app manter a tela acesa, a pausa de respirar funciona do mesmo jeito.
- Enquanto a tabela da água não for aplicada no banco de verdade, o sono fica guardado só no aparelho, e os treinos continuam subindo.
- As demonstrações usam dados de exemplo e não mexem na conta de ninguém, como as que já existem.
