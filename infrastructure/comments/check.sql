-- Run against the dedicated comment project. Every test row and counter is rolled back.
begin;
do $$
declare
  v_id uuid := gen_random_uuid();
  v_request uuid := gen_random_uuid();
  v_result jsonb;
  v_other jsonb;
  v_token text := 'non-secret-transaction-only-test-token';
  v_fingerprint text := repeat('a', 64);
begin
  assert not has_function_privilege('anon', 'public.ohelga_comments(text,jsonb)', 'execute');
  assert not has_function_privilege('authenticated', 'public.ohelga_comments(text,jsonb)', 'execute');
  assert not has_schema_privilege('anon', 'private', 'usage');
  assert not has_table_privilege('anon', 'private.ohelga_comments', 'select');
  assert not has_table_privilege('anon', 'private.ohelga_comments', 'insert');
  assert (select relrowsecurity from pg_class where oid = 'private.ohelga_comments'::regclass);

  insert into private.ohelga_comments(id, request_id, day, nickname, body, language, status)
  values (v_id, v_request, 1, 'QA-transaction', '<script>must stay plain text</script>', 'sv', 'pending');
  v_result := public.ohelga_comments('list', '{"day":1}');
  assert not (v_result->'comments') @> jsonb_build_array(jsonb_build_object('id', v_id));
  begin
    perform public.ohelga_comments('approve', jsonb_build_object('id', v_id, 'token', 'wrong'));
    raise exception 'test_expected_rejection';
  exception when raise_exception then
    if sqlerrm <> 'unauthorized' then raise; end if;
  end;
  update private.ohelga_comment_admin set token_hash = encode(sha256(convert_to(v_token, 'UTF8')), 'hex');
  perform public.ohelga_comments('approve', jsonb_build_object('id', v_id, 'token', v_token));
  v_result := public.ohelga_comments('list', '{"day":1}');
  assert (v_result->'comments') @> jsonb_build_array(jsonb_build_object('id', v_id));
  assert not ((v_result->'comments'->0) ? 'request_id');
  assert not ((v_result->'comments'->0) ? 'status');
  perform public.ohelga_comments('reject', jsonb_build_object('id', v_id, 'token', v_token));
  v_result := public.ohelga_comments('list', '{"day":1}');
  assert not (v_result->'comments') @> jsonb_build_array(jsonb_build_object('id', v_id));
  perform public.ohelga_comments('hold', jsonb_build_object('id', v_id, 'token', v_token));
  assert (select status from private.ohelga_comments where id = v_id) = 'pending';

  v_result := public.ohelga_comments('submit', jsonb_build_object('day', 1, 'nickname', 'Testi', 'body', 'Transaction only', 'language', 'fi', 'request_id', gen_random_uuid(), 'fingerprint', v_fingerprint, 'captcha_hash', repeat('b',64)));
  assert v_result->>'published' = 'true';
  assert exists (select 1 from private.ohelga_comments where body = 'Transaction only' and status = 'approved');
  begin
    perform public.ohelga_comments('submit', jsonb_build_object('day', 1, 'nickname', 'Testi', 'body', 'Replay test', 'language', 'fi', 'request_id', gen_random_uuid(), 'fingerprint', repeat('c',64), 'captcha_hash', repeat('b',64)));
    raise exception 'test_expected_rejection';
  exception when raise_exception then
    if sqlerrm <> 'captcha_reused' then raise; end if;
  end;
  begin
    perform public.ohelga_comments('submit', jsonb_build_object('day', 1, 'nickname', 'Testi', 'body', 'Transaction only', 'language', 'fi', 'request_id', gen_random_uuid(), 'fingerprint', v_fingerprint, 'captcha_hash', repeat('c',64)));
    raise exception 'test_expected_rejection';
  exception when raise_exception then
    if sqlerrm <> 'rate_limited' then raise; end if;
  end;
  if (now() at time zone 'Europe/Helsinki')::date < date '2026-12-24' then
    begin
      perform public.ohelga_comments('list', '{"day":24}');
      raise exception 'test_expected_rejection';
    exception when raise_exception then
      if sqlerrm <> 'locked' then raise; end if;
    end;
  end if;

  insert into private.ohelga_comments(request_id, day, nickname, body, language, status)
  select gen_random_uuid(), 1, 'Pagination test', 'Transaction only ' || n, 'fi', 'approved' from generate_series(1,25) n;
  v_result := public.ohelga_comments('list', '{"day":1}');
  assert jsonb_array_length(v_result->'comments') = 20;
  assert v_result->>'more' = 'true';
  v_other := public.ohelga_comments('list', jsonb_build_object('day', 1, 'after', v_result->>'cursor'));
  assert jsonb_array_length(v_other->'comments') >= 5;
  assert not (v_other->'comments') @> jsonb_build_array(v_result->'comments'->19);
end;
$$;
rollback;
