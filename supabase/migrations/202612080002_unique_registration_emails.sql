-- Preserve duplicate rows before keeping the oldest registration per email.
create table if not exists public.registrations_duplicate_archive as
select registrations.*, now() as archived_at
from public.registrations
where false;

insert into public.registrations_duplicate_archive
select registrations.*, now() as archived_at
from public.registrations
where id in (
  select id
  from (
    select
      id,
      row_number() over (
        partition by lower(email)
        order by created_at asc, id asc
      ) as duplicate_rank
    from public.registrations
  ) ranked
  where duplicate_rank > 1
);

delete from public.registrations
where id in (
  select id
  from (
    select
      id,
      row_number() over (
        partition by lower(email)
        order by created_at asc, id asc
      ) as duplicate_rank
    from public.registrations
  ) ranked
  where duplicate_rank > 1
);

create unique index if not exists registrations_email_unique
on public.registrations (lower(email));
