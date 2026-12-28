# Como o Kilo é organizado

## As pastas
```
index.html, sw.js, manifest.webmanifest, logo.svg, vercel.json   só o que o navegador e a Vercel pedem na raiz
app/
  inicio.js      liga as partes e abre a primeira tela
  nucleo/        as regras do treino: só contas. Sem tela, sem internet, sem relógio escondido
  dados/         o que o app guarda: no aparelho, na conta e a troca entre os dois
  celular/       som, voz, tela acesa, pôr na tela de início e, para o sw.js, o app guardado e a limpeza das versões velhas
  pecas/         o que mais de uma tela usa: botão, cartão, balão, folha de baixo, abas
    kilo/        o personagem: o corpo, uma pose por arquivo e os movimentos
  casca/         troca de tela, toques e desenho na página
  telas/         uma pasta por tela
  estilo/        cores, letras e movimentos
  externo/       código de fora, sem mudança (supabase)
docs/            este plano e o desenho
testes/          repete as pastas de app/
icons/  supabase/
```

## Quem pode usar quem
| Pasta | Pode usar |
|---|---|
| `nucleo` | só `nucleo` |
| `dados` | `nucleo`, `externo` |
| `celular` | `nucleo` |
| `pecas` | `nucleo` |
| `casca` | `nucleo`, `dados`, `celular`, `pecas` |
| `telas/uma` | tudo acima e a própria pasta. Nunca outra tela |
| `inicio.js` | tudo |

A seta vai sempre de cima para baixo, e nunca em círculo. Por isso dá para trocar o visual sem tocar nas contas, ou trocar onde os dados ficam sem tocar nas telas.

## Uma tela por dentro
```
app/telas/descanso/
  tela.js      desenha(estado) devolve o HTML. Só olha e desenha, não muda nada
  acoes.js     o que cada toque faz
  tela.css     só o que é desta tela
```
`desenha` recebe tudo de que precisa, então o teste roda sem navegador: chama a função e confere o texto.

## Pôr uma tela nova
1. Crie a pasta em `app/telas/` com os três arquivos.
2. Escreva a linha dela em `app/inicio.js` e a do estilo em `app/estilo/tudo.css`.
3. Escreva o teste em `testes/telas/`.

Nenhuma outra tela muda. Se precisou mexer em outra, a parte em comum devia ser uma peça.

## Cores, letras e movimentos
- Cor escrita em número só em `app/estilo/cores.css`. No resto, use o nome: `var(--botao)`. É assim que os quatro temas funcionam sem repetir nada.
- O valor guardado de cada tema é `dark` (Floresta), `light` (Menta), `noite` e `ceu`. `auto` segue o celular, com Floresta e Menta. Os nomes que a pessoa lê estão em `app/pecas/temas.js`.
- Tema novo pede um bloco em `cores.css`, uma linha em `temas.js`, a cor do fundo em `app/casca/tema.js` e no `index.html`, e a pose dele na tela `temas`.
- Os movimentos ficam em `app/estilo/movimento.css`, vindos de `docs/desenho/movimento.css`. Lá as cores estão em número: aqui viram nome.

## As peças
- Quase toda tela se monta com `tela.css`, `botoes`, `balao`, `topo`, `opcao`, `contador`, `folha-do-kilo` e a pasta `kilo/`.
- Botão e campo usam a cor `--dentro`: a do cartão na tela, e a do fundo dentro de um cartão ou de uma folha.
- Os movimentos de entrada rodam uma vez. Redesenhada sem mudar de assunto, a tela fica com `data-parada`. Quem diz que mudou de assunto é `momento(estado)`, em `acoes.js`.

## Dados
- Só `app/dados/aparelho.js` fala com o `localStorage`. Só `app/dados/nuvem.js` fala com o Supabase.
- As telas mudam os dados por funções com nome de ação, como `anotaExercicio` e `encerraTreino`. Nunca mexem direto no que está guardado.
- Nomes que não podem mudar: `bloquinho:v1`, `bloquinho:v1:levado`, `bloquinho:run`, `bloquinho:auth`, `bloquinho:theme`, `bloquinho:install-seen`, `bloquinho:u:<conta>`, `bloquinho:u:<conta>:nuvem`, `bloquinho:u:<conta>:run`, `bloquinho:u:<conta>:cuidados`, `bloquinho:u:<conta>:sono`, `bloquinho:u:<conta>:comida`, `bloquinho:u:<conta>:habitos` e `bloquinho:u:<conta>:dieta`.
- A série em andamento fica em `bloquinho:u:<conta>:run`, uma por conta. `bloquinho:run` é onde a versão anterior guardava: o app só lê e passa para a conta que tem o exercício.
- `bloquinho:u:<conta>:nuvem` é a cópia do que a conta confirmou, e só é guardada depois do caderno. Se o selo dela não confere, o app não sabe o que a pessoa apagou, e o treino fica na conta.
- O app pode estar aberto em mais de uma aba. Só `app/dados/caderno-guardado.js` guarda o caderno: ele junta o que mudou nesta aba com o que outra já guardou. O que muda nas duas vale para a última que guardou, e só naquele item.
- O campo `apagados` do caderno guardado tem os ids do que a pessoa apagou. Só sai da conta o que está nele. O que falta no caderno sem estar nele volta da conta.
- Guardar não muda o que a aba mostra. As novidades da outra entram no desenho seguinte, menos com a pessoa escrevendo, no meio de uma série ou com o treino apagado ainda aberto na tela.

## Os cuidados do dia
- A aba Conta é a tela `cuidados`, com o que o Kilo ajuda. A tela `conta` abre por ela. Os cuidados são a água, a comida e o sono, e cada um tem a sua chave. Os hábitos também têm uma, mas não são um cuidado: não contam para o "Dia completo".
- O "Dia completo" pede um treino da lista e tudo o que está ligado em dia: `cuidadosLigados`, em `app/nucleo/dia.js`. O que está desligado não conta. Sem nada ligado, fica a tela de treino feito.
- Os copos não ficam no caderno. Moram em `bloquinho:u:<conta>:cuidados` e na tabela `cuidados`, com uma linha por pessoa e por dia. Quem mexe neles é `app/dados/cuidados.js`.
- A água de um dia se guarda em partes que só crescem: `{ "k3x": 5, "k3x-a9b": 1 }` são cinco copos postos por uma abertura do app, e um deles tirado por outra. Cada abertura tem o seu nome, e ganha outro para o próximo copo depois que alguém tira da parte dela: senão, o que dois aparelhos tiraram a mais levaria o copo novo. Juntar é ficar com o maior de cada parte, no aparelho e no banco (o gatilho `junta_agua`), então nada se perde nem conta em dobro.
- `naConta`, no mesmo lugar, são os dias como a conta confirmou. O que passa disso falta subir. Quem sai da conta com copos por subir deixa eles no aparelho, no nome dela.
- O aparelho guarda os cuidados desde o primeiro dia anotado, porque o Calendário mostra tudo, também sem internet. Cada abertura do app busca uma vez a conta inteira e, depois disso, só os dias que ainda mudam: `app/dados/olhada.js`. Quem sai da conta só deixa no aparelho o que não subiu.
- `caderno.veioTudo` diz que os quatro já chegaram inteiros da conta. Fica guardado junto com os copos.
- Para não ler e juntar anos de anotações a cada desenho, `app/dados/guardado.js` só lê de novo o que outra aba mudou.
- `app/dados/troca-dos-cuidados.js` roda à parte da troca dos treinos. Sem a tabela no banco, a água, o sono, a comida e as marcas dos hábitos ficam no aparelho e os treinos sobem.
- O que outra aba guarda aparece na hora: o navegador avisa (`storage`, em `inicio.js`). `app/dados/avisos-dos-cuidados.js` lembra se algo já entrou na memória e ainda não apareceu na tela.
- A chave (`aguaLigada`) e as metas (`metasDaAgua`, desde qual dia cada uma vale) são ajustes. As duas guardam `quando`: entre dois aparelhos, vale a última que a pessoa mudou.

## O sono
- Cada noite ou cochilo tem um `id` e mora em `bloquinho:u:<conta>:sono` e na coluna `sono` da tabela `cuidados`, na linha do dia em que a pessoa deitou. Essa linha não muda nunca. O dia em que o sono conta é outro, o de acordar: veja `diaDoSono`, em `app/nucleo/sono.js`.
- O sono aberto tem `ate`, a hora de acordar. Ele termina com `acordou` ou, se a pessoa não lembra, com `semHora`. Enquanto está aberto, a tela Hoje e a Sono dão lugar à Dormindo ou à pergunta: `app/casca/sono-aberto.js`.
- Juntar é por `id`: valem as últimas horas (`quando`) e a última resposta (`respondeu`), cada uma por si. O apagado fica como `{ apagado: true }`, sem as horas, e não volta.
- O banco junta os copos, mas não o sono, a comida nem as marcas dos hábitos: ele troca a coluna inteira. Por isso `app/dados/troca-de-uma-coluna.js` só grava a linha se o `updated_at` ainda é o que o app viu. Se outro aparelho gravou no meio, o app busca, junta e tenta de novo.
- Nos ajustes ficam `sonoLigado`, `horaDeAcordar` e `metasDoSono`, com `quando`, como na água. Cada sono guarda a `meta` que valia nele.
- `app/casca/relogio.js` redesenha a Hoje, a Sono e a Dormindo a cada minuto: a hora de deitar chega, e a de acordar passa, com o app aberto.

## A comida e a dieta
- As refeições moram em `bloquinho:u:<conta>:comida` e na coluna `comida` da tabela `cuidados`, na linha do dia: `{ "almoco": { como, prato, quando } }`. Quem segue uma dieta guarda `{ lista, outra, noLugar, quando }`, com a lista daquele momento: mudar a dieta não mexe no que já foi anotado.
- Juntar é por refeição: vale a de maior `quando`, e a outra some. A que ficou sem anotar vira `{ apagada: true, quando }`, sem a resposta.
- A dieta mora nos ajustes. `dieta` tem os alimentos e o `quando` de cada refeição, e `segueDieta` diz se a pessoa segue agora. Sem `segueDieta`, ela ainda não respondeu à pergunta da primeira vez. Parar de seguir só muda `segueDieta`.
- Ao sair da conta, os ajustes saem do aparelho. A dieta e os hábitos que não subiram esperam em `bloquinho:u:<conta>:dieta`, e por isso não contam no aviso de sair: `perdeAoSair`, em `app/dados/troca.js`. Quais ajustes esperam está em `app/nucleo/ajustes-que-esperam.js`.
- A tela `comida` guarda em `tela.dia` o dia em que abriu. Quem estava marcando à meia-noite termina naquele dia, e quem não estava passa para hoje.

## A cara do Kilo
- `caraDoDia`, em `app/nucleo/cara.js`, junta a sede (`agua.js`), a fome (`fome.js`) e o cansaço (`cansaco.js`), e diz quem fica com o botão grande da tela Hoje. Ela sai do que já foi anotado e não guarda nada.
- A sede tem uma regra só, `coposQueFaltam`, na tela Hoje e na da água.
- Quem passa 7 dias sem anotar água ou comida deixa de ser cobrado.
- A pose de hoje sai de um lugar só, `app/pecas/kilo-de-hoje.js`: a tela Hoje e o Calendário mostram sempre a mesma.
- Num dia que já passou vale outra regra, `caraDoDiaPassado`: só falta o que foi anotado e ficou abaixo da meta, e a fome pede 2 refeições que não foram boas.
- O treino disputa o botão perto da hora de costume: `app/nucleo/hora-do-treino.js`.
- `settings.sempreAs` é só das demonstrações: é a hora do dia que vale para a manhã, a sede, a fome e o treino, para elas abrirem no mesmo ponto a qualquer hora.
- As sete caras de quem está mal se montam por partes, em `app/pecas/kilo/cara.js`. A de tudo em ordem é a de `exibe.js`.

## O Calendário
- Abre na semana. `tela.ver` é `mes` no mês, e `tela.semana` (o domingo) e `tela.mes` só existem fora da semana e do mês de agora: assim a tela aberta acompanha a virada do dia.
- O que enche cada assunto num dia está em `app/nucleo/assuntos.js`: qualquer treino ou atividade, a meta inteira de água e de sono daquele dia, e 3 das 4 refeições boas. Não é a conta do "Dia completo", que só pede tudo anotado.
- O recorde compara o mesmo assunto com todas as outras semanas. Na primeira semana da pessoa, e na água, na comida e no sono enquanto `veioTudo` é falso, o Kilo não diz que é recorde.
- As linhas dos hábitos saem de `habitosDaSemana`, em `app/nucleo/habitos.js`, com os dias e as pausas que valiam em cada data.
- O dia escolhido é o mesmo na semana e no mês: `app/telas/calendario/dia.js`. Ele só mostra a água, a comida e o sono. Quem corrige é a tela de cada um.

## As atividades fora do treino
- Uma atividade é uma rodada com `kind: 'free'`. Ela enche a parte do treino no Calendário, e não conta para o fogo, para a meta nem para o "Dia completo".
- A distância, sempre em metros, e o esforço ficam em `details`: `{ metros: 5200, esforco: 'medio' }`. No banco vão em `below_note`, onde já ia a ficha do jiu-jitsu.
- O nome anotado diz o que a atividade tem: `unidadeDaDistancia`, em `app/nucleo/distancia.js`, e `temEsforco`, em `app/nucleo/atividades.js`. Por isso os nomes da lista não mudam.
- A tela `mais` escolhe a atividade e a `atividade` preenche. O jiu-jitsu é uma folha que sobe por cima da tela em que a pessoa está.

## Os hábitos
- Os hábitos moram nos ajustes, em `habitos`, um por `id`. O nome e a figura têm `quando`. `dias` e `pausas` dizem o que vale desde cada data: mudar os dias não mexe na conta do que passou.
- As marcas moram em `bloquinho:u:<conta>:habitos` e na coluna `habitos` da tabela `cuidados`, na linha do dia: `{ "k3x": { feito, quando } }`. Vale a de maior `quando`.
- A conta da semana é sobre os dias que valeram, na época de cada um. Dia pausado ou de antes de o hábito existir não conta. Dia marcado conta sempre.
- O hábito apagado vira `{ apagado: true }`, sem o nome, e ganha de qualquer mudança feita em outro aparelho. É por ele que cada aparelho sabe quais marcas tirar. Depois de apagar, a troca procura elas na conta inteira: `app/dados/habitos.js`.
- A comida e as marcas se guardam do mesmo jeito: `app/dados/por-dia.js`.

## O fogo e o deload
- O número do fogo e o recorde não ficam guardados: `app/nucleo/fogo.js` conta os dois nos treinos anotados. A semana é a chave do domingo dela, como `2026-10-18`.
- Nos ajustes (`settings`) ficam as escolhas: `metas` (desde qual semana cada meta vale), `deloads` (`aceitou` ou `desistiu` em cada semana) e `deloadAdiado`. E o que a pessoa já viu: `festaDoFogo` e `fogoApagado`.
- Os ajustes se juntam um por um, e as metas e os deloads semana por semana. Nada sai dessas duas listas: quem muda de ideia escreve por cima.
- O exercício feito no deload guarda `leve` no `cfg` do registro. Quem compara, desenha gráfico ou sugere peso pula o que é leve.

## A meta com prazo
- Nos ajustes, `metas` são os treinos por semana, e `metaComPrazo` é a meta escolhida: o tipo, as semanas do prazo e o domingo em que começou. Encerrada, ela fica `null`.
- As anilhas não ficam guardadas: `app/nucleo/meta-com-prazo.js` conta as semanas batidas do fogo desde o começo da meta. Só os números da meta batida ficam, em `batida`, e não mudam mais.
- `semanaDaMetaBatida` é a semana que encheu a última barra. Ela não conta na barra seguinte, nem depois de encerrar.
- A semana na tela da meta sai de `semanaDaMeta`, em `app/nucleo/semana-da-meta.js`: os treinos do fogo e os dias que encheram no Calendário. Só os treinos põem anilha.
- O plano muda as metas da água e do sono com as mesmas funções das telas delas. `diasDeDieta`, com `quando`, fica nos ajustes ao lado da meta: encerrar ou trocar a meta não mexe nele.
- A meta tem `id`. A mesma meta se junta campo por campo, e a que foi encerrada ou trocada num aparelho não volta por outro.

## Sem internet e versão nova
`sw.js` guarda a lista inteira de arquivos de `app/` de uma vez. Assim ninguém fica com metade do app velho e metade do novo. Não use `?v=` nos endereços.
- A lista tem um endereço por linha, em aspas simples: `'/app/inicio.js',`. Os de uma tela ficam juntos, na mesma linha.
- O `sw.js` puxa `app/celular/guardados.js` e `app/celular/versoes-velhas.js` com `importScripts`. Eles não são módulos e nenhuma tela os usa.
- A versão se escreve `const VERSAO = 'kilo-xxxxxxxx';` e sai do conteúdo dos arquivos. O teste acusa a que está velha e diz a certa.

## O tema antes da primeira pintura
O tema se decide num script curto dentro do `index.html`, para a tela e a barra do celular não piscarem. É o único lugar fora de `app/dados/aparelho.js` que lê o que está guardado.
