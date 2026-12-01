create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to service_role;

create table private.ohelga_comments (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null unique,
  captcha_hash text check (char_length(captcha_hash) = 64),
  year smallint not null default 2026 check (year = 2026),
  day smallint not null check (day between 1 and 24),
  nickname text not null check (char_length(btrim(nickname)) between 2 and 40),
  body text not null check (char_length(btrim(body)) between 3 and 3000),
  language text not null check (language in ('fi', 'sv')),
  status text not null default 'approved' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  moderated_at timestamptz
);
create unique index ohelga_comments_captcha_once on private.ohelga_comments(captcha_hash) where captcha_hash is not null;
create index ohelga_comments_thread on private.ohelga_comments (day, created_at, id) where status = 'approved';
create index ohelga_comments_queue on private.ohelga_comments (status, created_at desc);

create table private.ohelga_comment_rates (
  bucket text primary key,
  hits integer not null,
  expires_at timestamptz not null
);
create table private.ohelga_comment_admin (
  singleton boolean primary key default true check (singleton),
  token_hash text not null check (char_length(token_hash) = 64)
);
alter table private.ohelga_comments enable row level security;
alter table private.ohelga_comment_rates enable row level security;
alter table private.ohelga_comment_admin enable row level security;
revoke all on all tables in schema private from public, anon, authenticated;
grant select, insert, update, delete on all tables in schema private to service_role;

-- Only the edge service can call this function. Anonymous readers have no table or RPC access.
create or replace function public.ohelga_comments(p_action text, p_payload jsonb)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  v_day integer;
  v_today date := (now() at time zone 'Europe/Helsinki')::date;
  v_open date;
  v_result jsonb;
  v_rows jsonb;
  v_limit integer := 20;
  v_after uuid;
  v_id uuid;
  v_bucket text;
  v_hits integer;
begin
  if p_action in ('queue', 'approve', 'reject', 'hold') then
    if not exists (
      select 1 from private.ohelga_comment_admin a
      where a.token_hash = encode(sha256(convert_to(coalesce(p_payload->>'token', ''), 'UTF8')), 'hex')
    ) then
      raise exception 'unauthorized' using errcode = 'P0001';
    end if;
    if p_action = 'queue' then
      if coalesce(p_payload->>'status', 'pending') not in ('pending', 'approved', 'rejected') then
        raise exception 'invalid' using errcode = 'P0001';
      end if;
      select coalesce(jsonb_agg(to_jsonb(c) - 'request_id' - 'captcha_hash' order by c.created_at desc), '[]'::jsonb) into v_rows
      from (select * from private.ohelga_comments
            where status = coalesce(p_payload->>'status', 'pending') order by created_at desc limit 100) c;
      return jsonb_build_object('comments', v_rows);
    end if;
    update private.ohelga_comments
    set status = case p_action when 'approve' then 'approved' when 'reject' then 'rejected' else 'pending' end,
        moderated_at = now()
    where id = (p_payload->>'id')::uuid returning id into v_id;
    if v_id is null then raise exception 'not_found' using errcode = 'P0001'; end if;
    return jsonb_build_object('ok', true);
  end if;

  v_day := (p_payload->>'day')::integer;
  if v_day is null or v_day not between 1 and 24 then raise exception 'invalid' using errcode = 'P0001'; end if;
  v_open := make_date(2026, 12, v_day);
  if v_today < v_open then raise exception 'locked' using errcode = 'P0001'; end if;

  if p_action = 'list' then
    v_after := nullif(p_payload->>'after', '')::uuid;
    select coalesce(jsonb_agg(to_jsonb(c) order by c.created_at desc, c.id desc), '[]'::jsonb) into v_rows
    from (select id, nickname, body, created_at from private.ohelga_comments
          where day = v_day and status = 'approved'
          and (v_after is null or (created_at, id) < (
            select created_at, id from private.ohelga_comments where id = v_after and day = v_day and status = 'approved'
          ))
          order by created_at desc, id desc limit v_limit + 1) c;
    return jsonb_build_object('comments', v_rows - v_limit, 'more', jsonb_array_length(v_rows) > v_limit,
      'cursor', case when jsonb_array_length(v_rows) > v_limit then v_rows->(v_limit - 1)->>'id' else null end);
  end if;

  if p_action <> 'submit' then raise exception 'invalid' using errcode = 'P0001'; end if;
  if coalesce(length(p_payload->>'fingerprint'), 0) <> 64 or coalesce(length(p_payload->>'captcha_hash'), 0) <> 64 then
    raise exception 'invalid' using errcode = 'P0001';
  end if;
  select jsonb_build_object('published', status = 'approved') into v_result
  from private.ohelga_comments where request_id = (p_payload->>'request_id')::uuid;
  if v_result is not null then return v_result; end if;
  if exists (select 1 from private.ohelga_comments where captcha_hash = p_payload->>'captcha_hash') then
    raise exception 'captcha_reused' using errcode = 'P0001';
  end if;

  -- Atomic counters and the insert share a transaction; failed attempts do not consume other quotas.
  delete from private.ohelga_comment_rates where expires_at < now();
  foreach v_bucket in array array[
    'all:' || v_today::text,
    'day:' || v_today::text || ':' || (p_payload->>'fingerprint'),
    'minute:' || floor(extract(epoch from now()) / 60)::text || ':' || (p_payload->>'fingerprint')
  ] loop
    insert into private.ohelga_comment_rates(bucket, hits, expires_at) values (v_bucket, 1, now() + interval '2 days')
    on conflict (bucket) do update set hits = private.ohelga_comment_rates.hits + 1
    where private.ohelga_comment_rates.hits < case when v_bucket like 'all:%' then 500 when v_bucket like 'day:%' then 20 else 1 end
    returning hits into v_hits;
    if v_hits is null then raise exception 'rate_limited' using errcode = 'P0001'; end if;
  end loop;
  begin
    insert into private.ohelga_comments(request_id, day, nickname, body, language, captcha_hash, status)
    values ((p_payload->>'request_id')::uuid, v_day, btrim(p_payload->>'nickname'), btrim(p_payload->>'body'), p_payload->>'language', p_payload->>'captcha_hash', 'approved')
    on conflict (request_id) do nothing;
  exception when unique_violation then
    raise exception 'captcha_reused' using errcode = 'P0001';
  end;
  select jsonb_build_object('published', status = 'approved') into v_result
  from private.ohelga_comments where request_id = (p_payload->>'request_id')::uuid;
  return v_result;
end;
$$;
revoke all on function public.ohelga_comments(text, jsonb) from public, anon, authenticated;
grant execute on function public.ohelga_comments(text, jsonb) to service_role;
