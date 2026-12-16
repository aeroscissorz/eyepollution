-- Petition backend tests.
-- Paste into Supabase Dashboard -> SQL Editor and run AFTER the migration.
-- Everything runs inside a transaction that is rolled back, so real data is untouched.
-- Success: the script finishes with the notice "ALL PETITION TESTS PASSED".
-- Failure: it stops with an "assert" error naming the broken case.

begin;

-- Act as a public, anonymous browser.
set local role anon;

do $$
declare
  fp       text := repeat('ab', 32);            -- 64 hex chars
  before   int;
  r        json;
begin
  select count into before from public.petition_stats where id = 1;

  -- 1. First signature is accepted and increments the count.
  r := public.sign_petition('00000000-0000-4000-8000-000000000001', fp);
  assert r->>'status' = 'ok', format('case 1: expected ok, got %s', r);
  assert (r->>'count')::int = before + 1, format('case 1: expected count %s, got %s', before + 1, r);

  -- 2. Same browser again is rejected and the count does not move.
  r := public.sign_petition('00000000-0000-4000-8000-000000000001', fp);
  assert r->>'status' = 'already', format('case 2: expected already, got %s', r);
  assert (r->>'count')::int = before + 1, format('case 2: count changed: %s', r);

  -- 3. Same fingerprint from new browsers: 2nd and 3rd accepted, 4th capped.
  r := public.sign_petition('00000000-0000-4000-8000-000000000002', fp);
  assert r->>'status' = 'ok', format('case 3a: expected ok, got %s', r);
  r := public.sign_petition('00000000-0000-4000-8000-000000000003', fp);
  assert r->>'status' = 'ok', format('case 3b: expected ok, got %s', r);
  r := public.sign_petition('00000000-0000-4000-8000-000000000004', fp);
  assert r->>'status' = 'capped', format('case 3c: expected capped, got %s', r);
  assert (r->>'count')::int = before + 3, format('case 3c: expected count %s, got %s', before + 3, r);

  -- 3d. Invalid hash is rejected.
  begin
    perform public.sign_petition('00000000-0000-4000-8000-000000000005', 'not-a-hash');
    assert false, 'case 3d: invalid hash was accepted';
  exception when sqlstate '22023' then
    null; -- expected
  end;

  -- 4. Direct writes as anon are refused.
  begin
    insert into public.signatures (visitor_id, fp_hash)
    values ('00000000-0000-4000-8000-000000000006', repeat('cd', 32));
    assert false, 'case 4a: anon inserted into signatures directly';
  exception when insufficient_privilege then
    null; -- expected
  end;

  begin
    update public.petition_stats set count = 999999 where id = 1;
    assert false, 'case 4b: anon updated petition_stats directly';
  exception when insufficient_privilege then
    null; -- expected
  end;

  begin
    perform 1 from public.signatures limit 1;
    assert false, 'case 4c: anon could read signatures';
  exception when insufficient_privilege then
    null; -- expected
  end;

  raise notice 'ALL PETITION TESTS PASSED';
end;
$$;

rollback;
