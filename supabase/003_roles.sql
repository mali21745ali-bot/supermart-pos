-- V0.3: run once in the Supabase SQL editor after schema.sql.
begin;
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles alter column role drop default;
alter table public.profiles add column if not exists enabled boolean not null default false;
alter table public.profiles add column if not exists email text;
-- Existing legacy roles stay disabled until explicitly provisioned.
alter table public.profiles add constraint profiles_role_check check (role in ('super_admin','admin','manager','cashier'));
alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
create or replace function public.pos_role() returns text
language sql stable security definer set search_path = ''
as $$ select role from public.profiles where id = auth.uid() and enabled and role in ('super_admin','admin') $$;
revoke all on function public.pos_role() from public, anon;
grant execute on function public.pos_role() to authenticated;
drop policy if exists pos_profiles_read on public.profiles;
create policy pos_profiles_read on public.profiles for select to authenticated
using (id = auth.uid() or public.pos_role() = 'super_admin');
create or replace function public.pos_manage_admin(p_email text, p_name text, p_enabled boolean)
returns void language plpgsql security definer set search_path = ''
as $$
declare target uuid;
begin
  if public.pos_role() is distinct from 'super_admin' then raise exception 'Super Admin required'; end if;
  select id into target from auth.users where lower(email)=lower(trim(p_email)) and email_confirmed_at is not null;
  if target is null then raise exception 'Create and confirm this user in Supabase Authentication first'; end if;
  if target=auth.uid() or exists(select 1 from public.profiles where id=target and role='super_admin') then raise exception 'Super Admin cannot be changed here'; end if;
  insert into public.profiles(id, full_name, email, role, enabled)
  values(target, trim(p_name), lower(trim(p_email)), 'admin', p_enabled)
  on conflict(id) do update set full_name=excluded.full_name,email=excluded.email,role='admin',enabled=excluded.enabled
  where public.profiles.role <> 'super_admin';
end $$;
revoke all on function public.pos_manage_admin(text,text,boolean) from public, anon;
grant execute on function public.pos_manage_admin(text,text,boolean) to authenticated;
commit;
-- Bootstrap: create/confirm owner in Authentication > Users first.
-- Replace email below and run separately in SQL Editor as database owner:
-- insert into public.profiles(id,full_name,email,role,enabled)
-- select id,'Store Owner',email,'super_admin',true from auth.users where email='OWNER_EMAIL'
-- on conflict(id) do update set role='super_admin',enabled=true,email=excluded.email;
-- No business-table API privileges are added in this migration.
