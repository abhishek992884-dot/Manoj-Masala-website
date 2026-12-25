-- Run ONLY in the approved project's SQL editor as the project owner.
-- First invite/create the owner account in Supabase Authentication > Users.
-- Replace this email string locally. Do not put an account password here.
do $$
declare
 approved_email text := 'REPLACE_WITH_YOUR_ADMIN_EMAIL';
 approved_user uuid;
begin
 if approved_email='REPLACE_WITH_YOUR_ADMIN_EMAIL' then
  raise exception 'Replace the admin email before running this script.';
 end if;
 select id into approved_user from auth.users where lower(email)=lower(approved_email);
 if approved_user is null then
  raise exception 'No Auth user found. Invite or create the account in Supabase Authentication first.';
 end if;
 insert into public.masala_admins(user_id) values(approved_user) on conflict(user_id) do nothing;
end $$;
-- Revoke an administrator through owner-only SQL by deleting their masala_admins row.
-- There is deliberately no public self-registration or self-promotion endpoint.
