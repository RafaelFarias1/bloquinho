-- Os cuidados do dia: uma linha por pessoa e por dia, com lugar para água, comida, sono e hábitos.
-- Por enquanto o app só usa a água. Nenhuma outra tabela muda.
--
-- A água fica em partes, e cada parte só cresce: {"k3x": 5, "k3x-a9b": 1} são cinco copos postos
-- por uma abertura do app, e um deles tirado por outra. Quem explica a conta é app/nucleo/agua.js.

create table public.cuidados (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  dia date not null,
  agua jsonb not null default '{}'::jsonb check (jsonb_typeof(agua) = 'object'),
  comida jsonb,
  sono jsonb,
  habitos jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, dia)
);

-- =========================================================
-- Dois aparelhos podem gravar o mesmo dia ao mesmo tempo: o banco junta
-- o que chega com o que já tem, pelo maior de cada parte, e nada se perde
-- =========================================================
create function public.junta_agua()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  select coalesce(jsonb_object_agg(tudo.parte, tudo.copos), '{}'::jsonb) into new.agua
  from (
    select partes.key as parte, max(partes.value::int) as copos
    from (
      select key, value from jsonb_each_text(old.agua)
      union all
      select key, value from jsonb_each_text(new.agua)
    ) as partes
    group by partes.key
  ) as tudo;
  return new;
end;
$$;

revoke execute on function public.junta_agua() from public, anon, authenticated;

create trigger cuidados_junta before update on public.cuidados for each row execute function public.junta_agua();
create trigger cuidados_touch before update on public.cuidados for each row execute function public.touch_updated_at();

-- =========================================================
-- RLS: cada pessoa só vê e muda os cuidados dela, mesmo que o caderno tenha mais gente.
-- Ninguém apaga pelo app: a linha some só com a conta.
-- =========================================================
alter table public.cuidados enable row level security;

create policy "vê os próprios cuidados" on public.cuidados
  for select to authenticated using (user_id = (select auth.uid()));
create policy "anota os próprios cuidados" on public.cuidados
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "muda os próprios cuidados" on public.cuidados
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

revoke all on public.cuidados from anon, authenticated;
grant select, insert, update on public.cuidados to authenticated;
