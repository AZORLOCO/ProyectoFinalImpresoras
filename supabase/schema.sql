-- Ejecutar una sola vez en Supabase > SQL Editor.
create table if not exists public.printers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  model text,
  technology text not null default 'FDM',
  created_at timestamptz not null default now()
);

alter table public.printers enable row level security;

create policy "Users can view their own printers"
on public.printers for select
using (auth.uid() = user_id);

create policy "Users can add their own printers"
on public.printers for insert
with check (auth.uid() = user_id);

create policy "Users can update their own printers"
on public.printers for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users can delete their own printers"
on public.printers for delete
using (auth.uid() = user_id);
