-- Manoj & Masala: prepared locally. Apply only to the owner's approved Supabase project.
-- This migration does not touch unrelated tables and deliberately fails on name collisions.
-- Supabase supplies auth.users, auth.uid(), anon and authenticated roles.
begin;
create function public.masala_valid_text(doc jsonb, max_length integer) returns boolean
language sql immutable set search_path = '' as $$
 select case when doc is null or jsonb_typeof(doc) <> 'object' then false else
   coalesce(jsonb_typeof(doc->'en') = 'string',false) and coalesce(length(btrim(doc->>'en')) between 1 and max_length,false)
   and not exists(select 1 from jsonb_each(doc) as item where item.key not in ('en','hi','pa') or jsonb_typeof(item.value) <> 'string' or length(item.value #>> '{}') > max_length)
 end;
$$;
create function public.masala_valid_frames(doc jsonb) returns boolean
language sql immutable set search_path = '' as $$
 select case when doc is null or jsonb_typeof(doc) <> 'array' then false
 when jsonb_array_length(doc) <> 3 then false else not exists (
 select 1 from jsonb_array_elements(doc) as scene(value) where
 case when jsonb_typeof(scene.value) <> 'array' then true
 when jsonb_array_length(scene.value) <> 2 then true
 else not (public.masala_valid_text(scene.value->0,180) and public.masala_valid_text(scene.value->1,180)) end) end;
$$;
create table public.masala_admins (
 user_id uuid primary key references auth.users(id) on delete cascade,
 created_at timestamptz not null default now()
);
alter table public.masala_admins enable row level security;
create function public.masala_is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
 select exists(select 1 from public.masala_admins where user_id = (select auth.uid()));
$$;
revoke all on function public.masala_is_admin() from public;
grant execute on function public.masala_is_admin() to anon,authenticated;
create policy masala_own_membership on public.masala_admins for select to authenticated using(user_id=(select auth.uid()));
revoke all on public.masala_admins from anon,authenticated;
grant select(user_id) on public.masala_admins to authenticated;

create table public.masala_products (
 id text primary key check(id ~ '^[a-z][a-z0-9-]{1,63}$'),
 name jsonb not null check(public.masala_valid_text(name,120)),
 eyebrow jsonb not null check(public.masala_valid_text(eyebrow,180)),
 category text not null check(category in ('Everyday essentials','Signature blends','Whole spices')),
 image text not null check(image in ('turmeric','chili','garam','whole','pepper-powder','mixed-masala','jeera','black-pepper','saunf','hero-spices')),
 description jsonb not null check(public.masala_valid_text(description,2000)),
 profile jsonb not null check(public.masala_valid_text(profile,300)),
 badge jsonb not null check(public.masala_valid_text(badge,120)),
 usage jsonb not null check(public.masala_valid_text(usage,2000)),
 aliases text not null default '' check(length(aliases)<=500),
 published boolean not null default false,
 available boolean not null default true,
 sort_order integer not null default 0 check(sort_order between 0 and 10000),
 version integer not null default 1 check(version>0),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index masala_products_public_order on public.masala_products(sort_order,id) where published;
create table public.masala_reels (
 id text primary key check(id ~ '^[a-z][a-z0-9-]{1,63}$'),
 name jsonb not null check(public.masala_valid_text(name,120)),
 tag jsonb not null check(public.masala_valid_text(tag,180)),
 ingredient jsonb not null check(public.masala_valid_text(ingredient,180)),
 image text not null check(image in ('turmeric','chili','garam','whole','pepper-powder','mixed-masala','jeera','black-pepper','saunf','hero-spices')),
 color text not null check(color ~ '^#[a-fA-F0-9]{6}$'),
 note jsonb not null check(public.masala_valid_text(note,700)),
 frames jsonb not null check(public.masala_valid_frames(frames)),
 published boolean not null default false,
 sort_order integer not null default 0 check(sort_order between 0 and 10000),
 version integer not null default 1 check(version>0),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.masala_shop (
 id text primary key default 'main' check(id='main'),
 name jsonb not null check(public.masala_valid_text(name,120)),
 tagline jsonb not null check(public.masala_valid_text(tagline,180)),
 address jsonb not null check(public.masala_valid_text(address,500)),
 hours jsonb not null check(public.masala_valid_text(hours,300)),
 phone_e164 text not null check(phone_e164 ~ '^\+[1-9][0-9]{7,14}$'),
 phone_display text not null check(length(btrim(phone_display)) between 5 and 40),
 maps_url text not null check(length(maps_url)<=1000 and maps_url ~ '^https://(maps\.app\.goo\.gl/[^[:space:]]+|(www\.|maps\.)google\.com/maps([/?][^[:space:]]*)?)$'),
 version integer not null default 1 check(version>0),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.masala_audit_log (
 id bigint generated always as identity primary key,
 actor_id uuid,
 table_name text not null,
 record_id text not null,
 operation text not null check(operation in ('INSERT','UPDATE','DELETE')),
 created_at timestamptz not null default now(),
 before_data jsonb,
 after_data jsonb
);
alter table public.masala_products enable row level security;
alter table public.masala_reels enable row level security;
alter table public.masala_shop enable row level security;
alter table public.masala_audit_log enable row level security;

create policy masala_products_read on public.masala_products for select to anon,authenticated using(published or (select public.masala_is_admin()));
create policy masala_products_insert on public.masala_products for insert to authenticated with check((select public.masala_is_admin()));
create policy masala_products_update on public.masala_products for update to authenticated using((select public.masala_is_admin())) with check((select public.masala_is_admin()));
create policy masala_reels_read on public.masala_reels for select to anon,authenticated using(published or (select public.masala_is_admin()));
create policy masala_reels_insert on public.masala_reels for insert to authenticated with check((select public.masala_is_admin()));
create policy masala_reels_update on public.masala_reels for update to authenticated using((select public.masala_is_admin())) with check((select public.masala_is_admin()));
create policy masala_shop_read on public.masala_shop for select to anon,authenticated using(true);
create policy masala_shop_insert on public.masala_shop for insert to authenticated with check((select public.masala_is_admin()));
create policy masala_shop_update on public.masala_shop for update to authenticated using((select public.masala_is_admin())) with check((select public.masala_is_admin()));
create policy masala_audit_read on public.masala_audit_log for select to authenticated using((select public.masala_is_admin()));
revoke all on public.masala_products,public.masala_reels,public.masala_shop,public.masala_audit_log from anon,authenticated;
grant usage on schema public to anon,authenticated;
grant select on public.masala_products,public.masala_reels,public.masala_shop to anon,authenticated;
grant insert,update on public.masala_products,public.masala_reels,public.masala_shop to authenticated;
grant select on public.masala_audit_log to authenticated;

create function public.masala_before_write() returns trigger
language plpgsql set search_path = '' as $$
begin
 if tg_op='INSERT' then new.version:=1;new.created_at:=now();else
 if new.id<>old.id then raise exception 'Record IDs cannot be changed.' using errcode='23514';end if;
 new.version:=old.version+1;new.created_at:=old.created_at;end if;
 new.updated_at:=now();return new;
end;$$;
create function public.masala_audit_write() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
 insert into public.masala_audit_log(actor_id,table_name,record_id,operation,before_data,after_data)
 values(auth.uid(),tg_table_name,coalesce(new.id,old.id),tg_op,case when tg_op='INSERT' then null else to_jsonb(old) end,case when tg_op='DELETE' then null else to_jsonb(new) end);
 return coalesce(new,old);
end;$$;
create trigger masala_products_version before insert or update on public.masala_products for each row execute function public.masala_before_write();
create trigger masala_reels_version before insert or update on public.masala_reels for each row execute function public.masala_before_write();
create trigger masala_shop_version before insert or update on public.masala_shop for each row execute function public.masala_before_write();
create trigger masala_products_audit after insert or update or delete on public.masala_products for each row execute function public.masala_audit_write();
create trigger masala_reels_audit after insert or update or delete on public.masala_reels for each row execute function public.masala_audit_write();
create trigger masala_shop_audit after insert or update or delete on public.masala_shop for each row execute function public.masala_audit_write();
revoke all on function public.masala_valid_text(jsonb,integer),public.masala_valid_frames(jsonb),public.masala_before_write(),public.masala_audit_write() from public;
grant execute on function public.masala_valid_text(jsonb,integer),public.masala_valid_frames(jsonb) to authenticated;
commit;
