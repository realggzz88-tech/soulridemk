-- Supabase grants execute on new public functions to anon and authenticated.
-- `revoke ... from public` does not remove those role grants, so a caller
-- could POST /rest/v1/rpc/create_spot_submission and skip Turnstile, or
-- pass someone else's user id. Only the service role may create a submission
-- or consume a rate-limit bucket. Admins still decide through the authenticated role.

revoke all on function public.consume_rate_limit(text, int) from public;
revoke all on function public.consume_rate_limit(text, int) from anon;
revoke all on function public.consume_rate_limit(text, int) from authenticated;
grant execute on function public.consume_rate_limit(text, int) to service_role;

revoke all on function public.create_spot_submission(uuid, text, text, text, text[], text[], text, text, text, text, double precision, double precision, boolean) from public;
revoke all on function public.create_spot_submission(uuid, text, text, text, text[], text[], text, text, text, text, double precision, double precision, boolean) from anon;
revoke all on function public.create_spot_submission(uuid, text, text, text, text[], text[], text, text, text, text, double precision, double precision, boolean) from authenticated;
grant execute on function public.create_spot_submission(uuid, text, text, text, text[], text[], text, text, text, text, double precision, double precision, boolean) to service_role;

revoke all on function public.decide_spot_submission(uuid, text) from public;
revoke all on function public.decide_spot_submission(uuid, text) from anon;
grant execute on function public.decide_spot_submission(uuid, text) to authenticated;
