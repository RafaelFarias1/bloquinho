# Bloquinho

Caderno de treino em que o Kilo, um peso de academia com rosto, treina junto com você: séries normais, técnicas avançadas, cardio e um calendário dos dias treinados. Cada pessoa tem a própria conta.

**No ar:** https://bloquinho-kappa.vercel.app

- **Séries normais**: séries × reps com descanso contado. As reps podem ser fixas (10) ou uma faixa (5 a 9): na faixa, sobe a carga quando chegar no topo em todas as séries. Dá pra mudar a carga de uma série pra outra; no fim ele diz se sobe, mantém ou baixa a carga.
- **Técnicas**: Muscle Round (6 blocos de 4 reps com 10 s de descanso), Cluster set e Rest-pause, com blocos, reps e descanso ajustáveis.
- **Tempo (cardio)**: cronômetro com meta em minutos e distância opcional. Serve pra esteira, bike, corrida, prancha.
- **Treino da vez**: a tela Hoje põe em destaque o treino que ficou aberto ou o próximo da lista. Depois de anotar um exercício, o seguinte abre sozinho, já com a carga sugerida.
- **Só anotar**: guarda as séries já feitas e preenche as que faltam com o plano, sem cronômetro.
- **Calendário**: a semana na tela Hoje e o mês inteiro numa tela, com cada dia na cor do último treino (subiu, igual, dia fraco ou outra atividade). Dá pra anotar outra atividade num dia (jiu-jitsu, futebol, corrida…) e corrigir depois.
- **Abaixo do normal**: quando o treino fecha com volume menor que o anterior, ou é encerrado antes de terminar, o app deixa contar o motivo (sono, comida, cansaço, dor, pouco tempo…) e guarda junto do treino.
- **Progresso**: no fim de cada exercício e de cada treino, mostra quanto você progrediu em relação ao treino anterior.
- **Histórico**: o peso mais alto de cada treino num gráfico, com a cor do resultado, e a lista de tudo o que foi anotado do exercício.
- **Conta**: criar conta com e-mail, celular e senha; entrar com e-mail e senha; "esqueci a senha" manda um link.
- **Aba Conta**: o e-mail, sair da conta, tema (automático, claro ou escuro), bipe, voz e a explicação das técnicas.
- **Abas e gestos**: as abas de baixo levam pra Treino, Calendário e Conta; deslizar o dedo da direita pra esquerda avança de aba e o contrário volta. Nas telas de dentro, puxar da beirada esquerda volta.
- **Diário de jiu-jitsu**: no calendário, anotar jiu-jitsu abre uma ficha com kimono ou sem kimono, quantos rolas, os golpes que encaixou e o que aprendeu.
- Funciona offline e pode ser instalado na tela do celular (PWA). O que você anota sem internet fica no aparelho e sobe quando conectar.

## Conta e banco (Supabase)

Projeto `bloquinho` no Supabase (ref `adwdrlpcxdxyuzicrdrw`, São Paulo). O esquema fica em `supabase/migrations/`:

- **Multitenant**: cada conta nova ganha um caderno (`tenants`) e entra nele como dona (`tenant_members`). Todo dado tem `tenant_id`, e o RLS só deixa ler e escrever nos cadernos de que a pessoa é membro.
- `profiles`: e-mail, celular (do cadastro) e preferências.
- `workouts` e `exercises`: os treinos montados. Em séries normais, `goal` guarda o mínimo da faixa de reps (0 = reps fixas).
- `sessions`: cada vez que um treino é feito (com o motivo, se ficou abaixo do normal) e as atividades avulsas do calendário. Atividade avulsa não usa o motivo da queda, então a ficha dela (jiu-jitsu: kimono, rolas, golpes) vai em JSON em `below_note`; o que aprendeu vai em `note`.
- `exercise_logs`: cada exercício anotado (carga, cargas por série, reps, minutos, km, veredito).

O app guarda tudo no aparelho e sincroniza com a conta (`app/dados/troca.js`): o que mudou desde a última vez sobe; o que mudou em outro aparelho desce. Se dois aparelhos mexem na mesma coisa, vale o último que subiu. Com o app aberto em duas abas, cada uma junta o que mudou nela com o que a outra já guardou. O caderno de antes do login vai pra primeira conta que entrar no aparelho; a demonstração não conta. Se a conta sai sozinha com algo por enviar, o caderno fica guardado no aparelho e sobe quando a mesma conta entra de novo.

Mudou o banco? Cria uma migration nova e sobe:

```bash
supabase migration new nome-da-mudanca
```

```bash
supabase db push --linked
```

A senha do banco fica em `.env.supabase` (fora do git). Configurações de login (sem confirmação de e-mail, endereços de volta do "esqueci a senha") ficam em `supabase/config.toml`, em `[remotes.producao]`, e sobem com `supabase config push`.

## Estrutura

```
index.html            casca da página
app/inicio.js         liga as partes e abre a primeira tela
app/nucleo/           as regras do treino: só contas
app/dados/            o que fica no aparelho, a conta no Supabase, a troca entre os dois e a demonstração (?demo)
app/celular/          som, voz, tela acesa e instalar no celular
app/pecas/            o que mais de uma tela usa, com o Kilo (`kilo/`)
app/casca/            troca de tela, toques e desenho na página
app/telas/            uma pasta por tela
app/estilo/           cores, medidas e movimentos (tudo.css junta todos)
app/externo/          supabase-js 2.118.0 (UMD), pra funcionar sem build e offline
sw.js                 guarda o app inteiro no aparelho, pra abrir offline
manifest.webmanifest  instalação no celular
icons/, logo.svg      ícones e logo
supabase/             config e migrations do banco
testes/               testes automáticos, nas mesmas pastas de app/
docs/                 como o código é organizado e o plano do visual novo
DESIGN.md             padrão de design do visual antigo, sai na etapa 4 (docs/etapas.md)
```

Mudou algo em `app/` ou no `index.html`? Atualize a `VERSAO` no `sw.js`, e ponha na lista dele o arquivo novo. `node --test "testes/**/*.teste.js"` diz o que falta e qual é a versão certa. Quem já tem o app abre na hora com a versão guardada, e a nova aparece na próxima vez que a pessoa abrir.

## Rodar localmente

É um site estático, sem build. Ele usa a mesma conta da nuvem:

```bash
python3 -m http.server 8080
```

Pra ver todas as telas sem entrar numa conta, abre com `?demo` (ex.: `http://localhost:8080/?demo`). Ele troca a nuvem por um dublê e enche o caderno com treinos de exemplo; `?demo=novo` começa o exemplo de novo. `?demo=conta-nova` abre outra demonstração, que começa sempre como uma conta recém-criada. Nada sai do aparelho.

## Deploy

A Vercel está ligada a este repositório: cada push na `main` publica sozinho.
