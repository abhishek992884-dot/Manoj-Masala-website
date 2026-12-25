begin;

create table public.masala_ai_rate_limits (
  bucket_key text primary key check (bucket_key ~ '^[a-f0-9]{64}$'),
  window_started_at timestamptz not null,
  request_count integer not null check (request_count > 0),
  updated_at timestamptz not null default now()
);

alter table public.masala_ai_rate_limits enable row level security;
revoke all on public.masala_ai_rate_limits from public, anon, authenticated;
grant all on public.masala_ai_rate_limits to service_role;
create index masala_ai_rate_limits_updated_at on public.masala_ai_rate_limits(updated_at);

create function public.masala_consume_ai_rate_limit(
  p_bucket_key text,
  p_max_requests integer,
  p_window_seconds integer
) returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_count integer;
begin
  if p_bucket_key !~ '^[a-f0-9]{64}$'
     or p_max_requests not between 1 and 100
     or p_window_seconds not between 1 and 86400 then
    raise exception 'Invalid rate-limit parameters.';
  end if;

  insert into public.masala_ai_rate_limits as existing (bucket_key, window_started_at, request_count, updated_at)
  values (p_bucket_key, now(), 1, now())
  on conflict (bucket_key) do update set
    request_count = case
      when existing.window_started_at + make_interval(secs => p_window_seconds) <= now() then 1
      else existing.request_count + 1
    end,
    window_started_at = case
      when existing.window_started_at + make_interval(secs => p_window_seconds) <= now() then now()
      else existing.window_started_at
    end,
    updated_at = now()
  returning request_count into current_count;

  if random() < 0.01 then
    delete from public.masala_ai_rate_limits
    where updated_at < now() - interval '1 day';
  end if;

  return current_count <= p_max_requests;
end;
$$;

revoke all on function public.masala_consume_ai_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.masala_consume_ai_rate_limit(text, integer, integer) to service_role;

commit;
