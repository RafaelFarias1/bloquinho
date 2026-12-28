# Kilo: o desenho novo do app

O Bloquinho passa a se chamar **Kilo**. O visual é feito do zero: nada de caderno, papel, post-it, carimbo ou letra de mão.
O Kilo é um peso de academia com rosto, que treina junto com a pessoa. Cada arquivo de `telas/` é uma tela pronta, em 390 × 844, e abre direto no navegador. Copie o desenho e o movimento, não só a ideia. O que está entre `{{ }}` é valor que muda, e o programa no fim do arquivo mostra como. `visor.js` só serve para abrir os desenhos: não vai para o app.

## As telas
| Tela do app | Desenho |
|---|---|
| Entrar e criar conta | `K-Entrar` |
| Início sem nenhum treino | `K-Novo` |
| Início, com o treino da vez | `K-Hoje` (claro: `L-Hoje`) |
| Início, com o treino de hoje feito | `K-Feito` |
| Lista do treino | `K-Treino` |
| Fazendo a série | `K-Serie` (claro: `L-Serie`) |
| Descanso | `K-Descanso` (claro: `L-Descanso`) |
| Falhou antes da hora | `K-Falhou` |
| Conferir e anotar o exercício | `K-Conferir` |
| Fim do treino, progrediu | `K-Fim` (claro: `L-Fim`) |
| Fim do treino, dia fraco | `K-Fraco` |
| O que rolou (motivo) | `K-Motivo` |
| Jiu-jitsu | `K-Jiu` (`K-Atividade` é a lista antiga, que saiu do app) |
| Histórico do exercício | `K-Historico` |
| Editar o treino | `K-Editar` |
| Conta e técnicas | `K-Conta`, `K-Tecnicas` |
| Pôr na tela do celular | `K-Instalar` |
| Ícone do app | `K-Icone`, com os arquivos prontos em `icones/` |
| Início, com o fogo no alto | `K-HojeFogo` |
| O fogo da semana | `K-Fogo` (claro: `L-Fogo`) |
| Fechou a semana | `K-FogoSubiu` |
| O Kilo avisa a semana de deload | `K-Deload` |
| Início, na semana de deload | `K-HojeDeload` |
| O fogo apagou | `K-FogoApagou` |
| Os seis tamanhos do fogo | `M-Fogo` (é uma folha com todos, não é uma tela) |
| Início, com a meta e o fogo no alto | `K-HojeMeta` |
| Escolher a meta e o prazo | `K-MetaEscolher` |
| O plano da meta | `K-MetaPlanoDia` (`K-MetaPlano` é o plano antigo, que saiu do app) |
| A meta andando | `K-MetaDia` (`K-Meta` e `L-Meta` são a tela antiga, que saiu do app) |
| Fechou a semana, com meta | `K-MetaAnilha` |
| Meta batida | `K-MetaBatida` |
| Escolher o tema | `K-Temas` |
| Início, com o dia inteiro | `K-Dia`, `K-DiaManha`, `K-DiaNoite`, `K-DiaCompleto` |
| Início, quando falta sono ou comida | `K-DiaCansado`, `K-DiaFome` |
| Água | `K-Agua`, `K-AguaMeta` (também em `N-` e `C-`) |
| Sono | `K-Sono`, `K-Dormindo`, `K-Acordei` |
| Respirar | `K-Respira` |
| Comida, sem dieta | `K-Comida`, `K-ComidaFeita` |
| A dieta da pessoa | `K-DietaInicio`, `K-DietaMontar`, `K-DietaPor`, `K-DietaDia` |
| Comida, com dieta | `K-ComidaDieta`, `K-ComidaOutra` |
| Outras atividades | `K-Mais`, `K-Correr` |
| Hábitos | `K-Habito` |
| No que o Kilo ajuda | `K-Cuidados` |
| Calendário, semana e mês | `K-Semana` (também em `N-` e `C-`), `K-Mes` (`K-Calendario` é o mês antigo, que saiu do app) |
| A cara do Kilo | `K-Cara` (serve para experimentar, não é uma tela do app) e `M-Cara` (as oito caras) |
| Os movimentos novos | `M-Agua`, `M-Sono`, `M-Corpo`, `M-Reacao` (folhas, com o momento de cada um) |

Tela ou estado que não está aqui (cardio, técnicas por bloco, esqueci a senha, sem internet, treino em andamento) usa as mesmas peças: fundo, cartões, botões e o Kilo.

Os arquivos de `icones/` são os que o app usa, com os mesmos nomes: `logo.svg` na raiz, os outros em `icons/`.

## As regras do desenho
- Letra Fredoka. Nenhum texto menor que 17 px. Pouco texto por tela.
- Uma ação principal por tela: botão amarelo grande, com a sombra embaixo. As outras são botões de fundo liso. Nada de texto solto clicável.
- Botão com pelo menos 44 px de altura. O da série é o maior da tela.
- As cores do escuro (tema Floresta) estão nos arquivos `K-` e as do claro (tema Menta) nos `L-`. O automático segue o celular, com esses dois.
- O tema Noite está nos arquivos `N-` e o tema Céu nos `C-`. O Kilo e o botão amarelo têm as mesmas cores em todos.

| Cor | Noite | Céu |
|---|---|---|
| Fundo | `#1e1940` | `#cbe4ff` |
| Cartão | `#312a63` | `#ffffff` |
| Trilho | `#5a4fa0` | `#97c0ec` |
| Texto | `#f7f1ff` | `#10264a` |
| Balão e texto do balão | `#f7f1ff` e `#10231f` | `#10264a` e `#ffffff` |
| Feito | `#7fe3dc` | `#63d3a4` |
| Sobe | `#7fe3dc` | `#0b6b4b` |
| Sombra do botão | `#c99a1e` | `#cf9a10` |

## Os movimentos
Estão todos em `movimento.css`. O Kilo é feito de partes: alça, corpo, olhos, boca, braços e pernas. Cada parte se mexe sozinha, e é isso que dá vida.

| Momento | O que se mexe |
|---|---|
| Sempre | Respira, pisca, olha para os lados, e a alça balança um pouco atrasada |
| Entrar numa tela | O Kilo cai e amassa no chão. Os cartões sobem um depois do outro. O balão estoura no fim |
| Hoje, Entrar e Primeiro dia | Acena com o braço. Os dias treinados carimbam em ordem |
| Série | Desce a barra se espremendo, sobe de uma vez, segura e sua. A série da vez pulsa |
| Descanso | Enche o peito, segura e sopra o ar. O anel e o relógio descem a cada segundo e ficam amarelos nos 10 finais |
| Exercício feito | O polegar sobe, ele pisca e brilha. A seta se risca e o peso novo carimba |
| Fim do treino | Pula e amassa, a sombra encolhe, os braços vibram, cai confete e a porcentagem conta de 0 até o valor |
| Dia fraco, Falhei antes, O que rolou | Balança devagar e levanta os ombros |
| Depois do treino | Dorme, e o Z sobe |
| Jiu-jitsu | Ginga e troca a guarda |
| Histórico | A linha se desenha e os pontos carimbam |
| Fogo da semana | O Kilo bate o martelo, saem faíscas, a anilha brilha e a chama dança. Quanto mais semanas, maior a chama |
| Meta | O Kilo ergue a barra se espremendo. As anilhas que faltam ficam apagadas. Barra cheia: ele sorri e cai confete |
| Fogo apagado | O martelo fica no chão e só sobe fumaça |
| Semana de deload | O Kilo balança na rede |
| Folha de baixo | Sobe com uma mola curta, e o Kilo espia por trás |
| Tocar num botão | Afunda na hora e volta |

- Movimento de tela dura menos de meio segundo e nunca segura o toque: dá para apertar antes de terminar.
- Só `transform` e `opacity`, para não travar em celular simples. As exceções são o anel do descanso e as linhas que se desenham.
- Tela escondida ou apagada: os movimentos param.
- Quem pediu menos movimento no celular não vê nenhum, e nada some por causa disso.

## O que não pode mudar
- Os treinos já anotados, a forma de entrar, a configuração do Supabase e o endereço do app.
- A conta que diz se o peso sobe, fica ou baixa.
- Nenhuma função some: tudo o que o app faz hoje continua, com o desenho novo.
