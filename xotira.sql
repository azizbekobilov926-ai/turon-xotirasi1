-- Turon Xotira bazasi. Supabase > SQL Editor ga to'liq nusxalab, "Run" ni bosing.
create table if not exists public.xotiralar (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending','approved')),
  type text not null check (type in ('surat','xotira','hudud','hujjat')),
  title text not null, region text not null, district text not null default '', year text not null default '',
  story text not null default '', author text not null default '', contact text not null default '', image text
);
-- Saytdan tashqaridan hech kim o'qiy va yoza olmaydi: faqat server (maxfiy kalit) ishlaydi.
alter table public.xotiralar enable row level security;
grant all on public.xotiralar to service_role;
insert into storage.buckets (id, name, public) values ('xotira', 'xotira', false) on conflict (id) do nothing;
