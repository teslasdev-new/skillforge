create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  track text not null,
  experience text not null,
  created_at timestamptz not null default now()
);

alter table public.registrations enable row level security;

create unique index if not exists registrations_email_unique
on public.registrations (lower(email));
