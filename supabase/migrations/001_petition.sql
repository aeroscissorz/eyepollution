-- Eye Pollution petition
-- Run once in Supabase: Dashboard -> SQL Editor -> paste -> Run
-- (or `supabase db push` if you use the Supabase CLI).
--
-- Security model
--   * The public (anon role) can READ the single counter row and nothing else.
--   * The only way to write is the sign_petition() RPC, which runs as the owner
--     (security definer) and enforces:
--       - one signature per browser (visitor_id, a random UUID kept in localStorage)
--       - at most 3 signatures per device fingerprint hash (soft cap for private windows)
--   * Raw fingerprint data never reaches the server, only a SHA-256 hex hash.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table if not exists public.signatures (
  visitor_id uuid primary key,
  fp_hash    text not null check (fp_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now()
);

create index if not exists signatures_fp_hash_idx on public.signatures (fp_hash);

create table if not exists public.petition_stats (
  id         int primary key check (id = 1),
  count      int not null default 0 check (count >= 0),
  updated_at timestamptz not null default now()
);

insert into public.petition_stats (id, count)
values (1, 0)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Counter trigger
-- ---------------------------------------------------------------------------
create or replace function public.bump_petition_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.petition_stats ps
     set count = ps.count + 1,
         updated_at = now()
   where ps.id = 1;
  return new;
end;
$$;

drop trigger if exists signatures_bump_count on public.signatures;
create trigger signatures_bump_count
after insert on public.signatures
for each row execute function public.bump_petition_count();

-- ---------------------------------------------------------------------------
-- Row level security and grants
-- ---------------------------------------------------------------------------
alter table public.signatures enable row level security;
alter table public.petition_stats enable row level security;

-- signatures: no policies at all, so anon/authenticated can neither read nor write.
revoke all on table public.signatures from anon, authenticated;

-- petition_stats: read-only for everyone.
revoke insert, update, delete, truncate, references, trigger on table public.petition_stats from anon, authenticated;
grant select on table public.petition_stats to anon, authenticated;

drop policy if exists "Public can read petition stats" on public.petition_stats;
create policy "Public can read petition stats"
  on public.petition_stats
  for select
  to anon, authenticated
  using (true);

-- ---------------------------------------------------------------------------
-- The one public write: sign_petition
-- ---------------------------------------------------------------------------
create or replace function public.sign_petition(p_visitor_id uuid, p_fp_hash text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_fp_uses  int;
  v_inserted int;
  v_total    int;
  c_fp_cap   constant int := 3;
begin
  if p_visitor_id is null or p_fp_hash is null or p_fp_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'sign_petition: invalid input' using errcode = '22023';
  end if;

  -- Serialize concurrent calls for the same fingerprint so the cap can't be raced.
  perform pg_advisory_xact_lock(hashtextextended(p_fp_hash, 0));

  if exists (select 1 from public.signatures s where s.visitor_id = p_visitor_id) then
    select ps.count into v_total from public.petition_stats ps where ps.id = 1;
    return json_build_object('status', 'already', 'count', v_total);
  end if;

  select count(*) into v_fp_uses from public.signatures s where s.fp_hash = p_fp_hash;
  if v_fp_uses >= c_fp_cap then
    select ps.count into v_total from public.petition_stats ps where ps.id = 1;
    return json_build_object('status', 'capped', 'count', v_total);
  end if;

  insert into public.signatures (visitor_id, fp_hash)
  values (p_visitor_id, p_fp_hash)
  on conflict (visitor_id) do nothing;
  get diagnostics v_inserted = row_count;

  select ps.count into v_total from public.petition_stats ps where ps.id = 1;

  if v_inserted = 0 then
    return json_build_object('status', 'already', 'count', v_total);
  end if;
  return json_build_object('status', 'ok', 'count', v_total);
end;
$$;

revoke all on function public.sign_petition(uuid, text) from public;
grant execute on function public.sign_petition(uuid, text) to anon, authenticated;

revoke all on function public.bump_petition_count() from public;
revoke all on function public.bump_petition_count() from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Realtime: stream counter updates to every visitor
-- ---------------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
     where pubname = 'supabase_realtime'
       and schemaname = 'public'
       and tablename = 'petition_stats'
  ) then
    alter publication supabase_realtime add table public.petition_stats;
  end if;
end;
$$;
