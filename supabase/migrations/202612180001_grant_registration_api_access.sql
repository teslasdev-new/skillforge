-- The backend uses Supabase's server-side secret key, which authenticates as
-- service_role. Keep the table usable even when it was created with restrictive
-- default privileges.
grant usage on schema public to service_role;
revoke all on table public.registrations from anon, authenticated;
grant select, insert, update, delete on table public.registrations to service_role;
