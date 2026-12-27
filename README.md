# Kilo

App de treino que roda no celular. O Kilo, um peso de academia com rosto, treina junto: conta as séries e o descanso, diz quando subir o peso e marca os dias no calendário. Abre sem internet, e cada pessoa tem a própria conta.

**No ar:** https://bloquinho-kappa.vercel.app

O app se chamava Bloquinho. O endereço, o repositório e os nomes guardados no aparelho continuam com o nome antigo de propósito.

## Rodar

É um site estático, sem etapa de montagem:

```bash
python3 -m http.server 8080
```

- `http://localhost:8080` usa a conta de verdade, na nuvem.
- `/?demo` abre com quatro semanas de treino de exemplo, sem conta. `/?demo=novo` começa o exemplo de novo.
- `/?demo=conta-nova` abre como uma conta que acabou de ser criada.

## Mudar o código

Leia o [AGENTS.md](AGENTS.md) e o [docs/arquitetura.md](docs/arquitetura.md). As telas estão desenhadas em [docs/desenho](docs/desenho/LEIA.md).

```bash
node --test "testes/**/*.teste.js"
```

Mudou algo em `app/` ou no `index.html`? O teste diz a `VERSAO` nova do `sw.js` e o que falta na lista dele.

## Conta e banco

Ficam no Supabase, no projeto `bloquinho` (ref `adwdrlpcxdxyuzicrdrw`, São Paulo). As tabelas estão em `supabase/migrations/`, e cada pessoa só lê e escreve o que é dela. A senha do banco fica em `.env.supabase`, fora do git.

```bash
supabase migration new nome-da-mudanca
supabase db push --linked
```

As configurações de entrar ficam em `supabase/config.toml`, em `[remotes.producao]`, e sobem com `supabase config push`.

## Pôr no ar

A Vercel publica sozinha cada push na `main`.
