-- Submissions: protected-area rejection and the daily cap.
-- Boundaries are the OpenStreetMap polygons from 20261214120000.

begin;

create extension if not exists pgtap with schema extensions;

select plan(7);

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change, email_change_token_new,
  email_change_token_current, phone_change, phone_change_token, reauthentication_token,
  is_sso_user, is_anonymous
) values (
  '00000000-0000-0000-0000-000000000000',
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  'authenticated', 'authenticated', 'submitter@example.com',
  extensions.crypt('Password10', extensions.gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"username":"submitter"}'::jsonb,
  now(), now(), '', '', '', '', '', '', '', '', false, false
);

select is(
  public.protected_area_at(41.0117, 21.0213),
  'ezerani',
  'Ezerani contains the nature-park point'
);

select is(
  public.protected_area_at(41.99, 21.43),
  null,
  'Skopje is outside every stored boundary'
);

select throws_ok(
  $$ select public.create_spot_submission(
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'ip-blocked',
    'Видиковец',
    'nature',
    array['viewpoint'],
    array['summer']::text[],
    'Од превојот се гледа целото езеро и патот е тесен на последните километри.',
    'mk',
    'Поглед',
    'View',
    41.0117,
    21.0213,
    false
  ) $$,
  '23514',
  'protected area',
  'a point inside a stored boundary is rejected'
);

select lives_ok(
  $$ select public.create_spot_submission(
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'ip-ok',
    'Видиковец',
    'nature',
    array['viewpoint'],
    array['summer']::text[],
    'Од превојот се гледа целото езеро и патот е тесен на последните километри.',
    'mk',
    'Поглед',
    'View',
    41.99,
    21.43,
    false
  ) $$,
  'a point outside the boundaries is stored'
);

select is(
  (select status from public.spot_submissions where user_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'),
  'pending',
  'a new submission waits for moderation'
);

select lives_ok(
  $$ select public.create_spot_submission(
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'ip-2', 'Второ', 'nature', '{}', '{}',
    'Од превојот се гледа целото езеро и патот е тесен на последните километри.',
    'mk', 'Поглед', 'View', 41.98, 21.42, false
  ) $$,
  'the second submission of the day is stored'
);

select throws_ok(
  $$ select public.create_spot_submission(
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'ip-3', 'Трето', 'nature', '{}', '{}',
    'Од превојот се гледа целото езеро и патот е тесен на последните километри.',
    'mk', 'Поглед', 'View', 41.97, 21.41, false
  ); select public.create_spot_submission(
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'ip-4', 'Четврто', 'nature', '{}', '{}',
    'Од превојот се гледа целото езеро и патот е тесен на последните километри.',
    'mk', 'Поглед', 'View', 41.96, 21.40, false
  ) $$,
  '53400',
  'rate limit',
  'a new account stops at three submissions a day'
);

select * from finish();
rollback;
