-- Direct RPC must not skip Turnstile or spoof a user id.
-- create_spot_submission and consume_rate_limit are service_role only.
-- decide_spot_submission stays available to authenticated (the function still checks is_admin).

begin;

create extension if not exists pgtap with schema extensions;

select plan(8);

select ok(
  not has_function_privilege(
    'anon',
    'public.consume_rate_limit(text, int)',
    'execute'
  ),
  'anon cannot execute consume_rate_limit'
);

select ok(
  not has_function_privilege(
    'authenticated',
    'public.consume_rate_limit(text, int)',
    'execute'
  ),
  'authenticated cannot execute consume_rate_limit'
);

select ok(
  has_function_privilege(
    'service_role',
    'public.consume_rate_limit(text, int)',
    'execute'
  ),
  'service_role can execute consume_rate_limit'
);

select ok(
  not has_function_privilege(
    'anon',
    'public.create_spot_submission(uuid, text, text, text, text[], text[], text, text, text, text, double precision, double precision, boolean)',
    'execute'
  ),
  'anon cannot execute create_spot_submission'
);

select ok(
  not has_function_privilege(
    'authenticated',
    'public.create_spot_submission(uuid, text, text, text, text[], text[], text, text, text, text, double precision, double precision, boolean)',
    'execute'
  ),
  'authenticated cannot execute create_spot_submission'
);

select ok(
  has_function_privilege(
    'service_role',
    'public.create_spot_submission(uuid, text, text, text, text[], text[], text, text, text, text, double precision, double precision, boolean)',
    'execute'
  ),
  'service_role can execute create_spot_submission'
);

select ok(
  not has_function_privilege(
    'anon',
    'public.decide_spot_submission(uuid, text)',
    'execute'
  ),
  'anon cannot execute decide_spot_submission'
);

select ok(
  has_function_privilege(
    'authenticated',
    'public.decide_spot_submission(uuid, text)',
    'execute'
  ),
  'authenticated can execute decide_spot_submission'
);

select * from finish();
rollback;
