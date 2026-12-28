# Rodar o Kilo no computador

É um site estático, sem etapa de montagem:

```bash
python3 -m http.server 8080
```

- `http://localhost:8080` usa a conta de verdade, na nuvem.
- `/?demo` abre com quatro semanas de treino e um hábito de exemplo, sem conta. `/?demo=novo` começa o exemplo de novo.
- `/?demo=conta-nova` abre como uma conta que acabou de ser criada.
- `/?demo=fogo-cresce` abre com o fogo a um treino de crescer.
- `/?demo=deload` abre com o aviso da semana de deload.
- `/?demo=fogo-apagou` abre com o fogo que acabou de apagar.
- `/?demo=meta-nova` abre sem meta, para escolher uma.
- `/?demo=meta-dia` abre com uma meta e a semana de treinos, água, dieta e sono. Toque nas anilhas, no alto.
- `/?demo=meta-anilha` abre a um treino de ganhar uma anilha.
- `/?demo=meta-cheia` abre a um treino de encher a barra.
- `/?demo=meta-prazo` abre com o prazo acabado e a barra incompleta.
- `/?demo=agua-manha` abre na manhã, sem nenhum copo.
- `/?demo=agua-metade` abre com o treino por fazer e a água pela metade.
- `/?demo=agua-quase` abre com o treino feito, a um copo do dia completo.
- `/?demo=sono-noite` abre na hora de deitar, com o dia cheio.
- `/?demo=sono-dormindo` abre dormindo, antes da hora de acordar.
- `/?demo=sono-faltou` abre na noite em que faltou o "Acordei!".
- `/?demo=comida-livre` abre sem dieta e com nada anotado. Toque em Comida.
- `/?demo=comida-dieta` abre com dieta e 2 de 4 refeições anotadas.
- `/?demo=comida-quase` abre com o treino feito, a uma refeição do dia completo.
- `/?demo=cara-forte` abre com a água, a comida e o sono em ordem, e o Kilo forte.
- `/?demo=cara-sede` abre com o Kilo com sede.
- `/?demo=cara-fome` abre com fome, e com a dieta no cartão.
- `/?demo=cara-sono` abre com o Kilo cansado.
- `/?demo=cara-sede-fome`, `cara-sede-sono` e `cara-fome-sono` abrem com duas coisas faltando.
- `/?demo=cara-tudo` abre com sede, fome e sono.

As três do fogo, as cinco da meta, as três da água, as três do sono, as três da comida, as oito da cara e a da conta nova começam de novo cada vez que a página abre.

## Mudar o código
Leia o [AGENTS.md](../AGENTS.md) e o [arquitetura.md](arquitetura.md). As telas estão desenhadas em [desenho](desenho/LEIA.md).

```bash
node --test "testes/**/*.teste.js"
```

Mudou algo em `app/` ou no `index.html`? O teste diz a `VERSAO` nova do `sw.js` e o que falta na lista dele.

## Conta e banco
Ficam no Supabase. As tabelas estão em `supabase/migrations/`, e cada pessoa só lê e escreve o que é dela. A senha do banco fica em `.env.supabase`, fora do git.

```bash
supabase migration new nome-da-mudanca
supabase db push --linked
```

As configurações de entrar ficam em `supabase/config.toml`, em `[remotes.producao]`, e sobem com `supabase config push`.

## Pôr no ar
A Vercel publica sozinha cada push na `main`.

O app se chamava Bloquinho. O endereço, o repositório e os nomes guardados no aparelho continuam com o nome antigo de propósito.
