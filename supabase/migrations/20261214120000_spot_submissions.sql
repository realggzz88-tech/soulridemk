-- Community spot submissions.
-- Protected boundaries: OpenStreetMap contributors, ODbL, via Nominatim polygon_geojson.
-- https://www.openstreetmap.org/copyright
-- Retrieved 2026-12-14. Polygons are simplified; the source relations are stored on each row.

create table public.protected_areas (
  id text primary key,
  kind text not null check (kind in ('strict', 'protected')),
  name_mk text not null,
  name_en text not null,
  osm_type text not null,
  osm_id bigint not null,
  geom extensions.geometry(MultiPolygon, 4326) not null
);

alter table public.protected_areas enable row level security;

create policy protected_areas_read on public.protected_areas
for select to anon, authenticated
using (true);

grant select on public.protected_areas to anon, authenticated;

insert into public.protected_areas (id, kind, name_mk, name_en, osm_type, osm_id, geom)
values (
  'galicica',
  'protected',
  'Национален парк Галичица',
  'Galičica National Park',
  'relation',
  6195758,
  extensions.ST_Multi(extensions.ST_SetSRID(extensions.ST_GeomFromGeoJSON('{"type": "MultiPolygon", "coordinates": [[[[20.7323827, 40.9118292], [20.75992, 40.9023421], [20.8144155, 40.8992662], [20.8255188, 40.9045644], [20.8479599, 40.9376928], [20.8985326, 40.9178873], [20.911651, 40.9173076], [20.915592, 40.9237934], [20.9484821, 40.9225635], [20.9691406, 40.9101741], [20.9786137, 40.8977906], [20.9776312, 40.8895008], [20.9846461, 40.8932759], [20.984061, 40.907847], [20.9943514, 40.9126501], [20.9673982, 40.9200646], [20.9447, 40.9363303], [20.9165927, 40.9386378], [20.8985177, 40.9549691], [20.9277978, 40.9898112], [20.9213465, 40.9872723], [20.9164955, 40.9987136], [20.9007754, 41.0050429], [20.9015601, 41.0245794], [20.8901367, 41.0489002], [20.9038448, 41.0605786], [20.905368, 41.0931411], [20.8928891, 41.103131], [20.8974381, 41.1108916], [20.8832364, 41.1344628], [20.851963, 41.1359382], [20.8221175, 41.1116844], [20.8197611, 41.0898807], [20.8017024, 41.0549668], [20.8098757, 41.0169273], [20.7963447, 40.9964086], [20.7995841, 40.9873534], [20.7748018, 40.9530565], [20.7798149, 40.9326543], [20.7323827, 40.9118292]]], [[[20.9868294, 40.8689098], [20.9923164, 40.8680529], [20.9868294, 40.8689098]]]]}'), 4326))
);

insert into public.protected_areas (id, kind, name_mk, name_en, osm_type, osm_id, geom)
values (
  'pelister',
  'protected',
  'Национален парк Пелистер',
  'Pelister National Park',
  'relation',
  6194687,
  extensions.ST_Multi(extensions.ST_SetSRID(extensions.ST_GeomFromGeoJSON('{"type": "MultiPolygon", "coordinates": [[[[21.0516196, 41.0539113], [21.0598396, 41.0371288], [21.074029, 41.0344324], [21.0735381, 41.017341], [21.060964, 41.0115447], [21.0655902, 41.0024834], [21.0580457, 40.9948654], [21.0752118, 40.9810329], [21.0716928, 40.9748447], [21.077658, 40.9599709], [21.0845223, 40.9645079], [21.0873483, 40.9566717], [21.1150351, 40.9722849], [21.1248134, 40.9690511], [21.1276952, 40.9524518], [21.1488889, 40.9543705], [21.1573497, 40.9323857], [21.1662696, 40.9212382], [21.1790155, 40.9179629], [21.1774571, 40.9126399], [21.192468, 40.9183557], [21.1976837, 40.9149145], [21.1913815, 40.9005398], [21.2069218, 40.8838317], [21.2420129, 40.8742505], [21.2512263, 40.862204], [21.3122514, 40.8666429], [21.3117161, 40.876238], [21.3038852, 40.8807921], [21.3073388, 40.8846743], [21.2962462, 40.8847667], [21.2817194, 40.8954079], [21.3040783, 40.9046526], [21.2943794, 40.912928], [21.299143, 40.9260938], [21.2796356, 40.9439524], [21.3138522, 40.9489412], [21.3230256, 40.9561119], [21.3368292, 40.9478977], [21.3439445, 40.9521583], [21.3438179, 40.9623625], [21.3529929, 40.961945], [21.3502123, 40.9718895], [21.3552334, 40.9757777], [21.3099896, 40.9983789], [21.2960433, 41.0131199], [21.3013531, 41.0203668], [21.2827279, 41.016023], [21.2771087, 41.0270724], [21.2635876, 41.029055], [21.2551762, 41.0212766], [21.2427768, 41.0283275], [21.2595437, 41.0376048], [21.2355415, 41.0452303], [21.2436407, 41.0659666], [21.2264006, 41.0656171], [21.2146214, 41.0551976], [21.1949662, 41.0580453], [21.1774438, 41.0525536], [21.1375502, 41.0682475], [21.0576928, 41.0623124], [21.0516196, 41.0539113]]]]}'), 4326))
);

insert into public.protected_areas (id, kind, name_mk, name_en, osm_type, osm_id, geom)
values (
  'mavrovo',
  'protected',
  'Национален парк Маврово',
  'Mavrovo National Park',
  'relation',
  6197529,
  extensions.ST_Multi(extensions.ST_SetSRID(extensions.ST_GeomFromGeoJSON('{"type": "MultiPolygon", "coordinates": [[[[20.5141507, 41.7277046], [20.5300449, 41.6876043], [20.5167866, 41.6613581], [20.5266147, 41.6519951], [20.5255693, 41.6353325], [20.5432135, 41.6229199], [20.5548587, 41.6014935], [20.5577075, 41.5819846], [20.5524165, 41.570703], [20.5933298, 41.5626322], [20.6400491, 41.536113], [20.6532461, 41.5354862], [20.6916866, 41.5077339], [20.7101772, 41.5067597], [20.7392416, 41.4913154], [20.7561288, 41.4941924], [20.7472453, 41.516754], [20.7581501, 41.5355364], [20.7796936, 41.5442414], [20.8004217, 41.5408688], [20.7979326, 41.5605562], [20.812305, 41.5623994], [20.8096914, 41.5827094], [20.8168154, 41.5894823], [20.8078461, 41.6034736], [20.811275, 41.6132427], [20.8050995, 41.6239744], [20.7892057, 41.6225058], [20.7770328, 41.6300693], [20.7949715, 41.6471321], [20.8197722, 41.6495211], [20.8323893, 41.670041], [20.8225616, 41.6893897], [20.8244929, 41.7079214], [20.8057003, 41.7364131], [20.7839851, 41.732442], [20.7846718, 41.7408963], [20.7630424, 41.7485811], [20.7427006, 41.7678531], [20.7461338, 41.7835353], [20.725683, 41.7897783], [20.730341, 41.7979979], [20.717884, 41.8161901], [20.7305083, 41.828976], [20.7431254, 41.8306388], [20.741447, 41.8391971], [20.7278519, 41.8472487], [20.7355785, 41.8581858], [20.7069585, 41.8657103], [20.6834825, 41.857728], [20.67848, 41.8685307], [20.6633532, 41.8752736], [20.648426, 41.8745322], [20.6192469, 41.8577899], [20.5940163, 41.8774009], [20.5703827, 41.8770029], [20.557432, 41.8683463], [20.5634282, 41.8426667], [20.5594325, 41.823989], [20.5744037, 41.7892417], [20.5465802, 41.7913532], [20.5461691, 41.7797052], [20.5319359, 41.7765699], [20.5355285, 41.7689748], [20.5204133, 41.7511387], [20.5141507, 41.7277046]]]]}'), 4326))
);

insert into public.protected_areas (id, kind, name_mk, name_en, osm_type, osm_id, geom)
values (
  'shar',
  'protected',
  'Национален парк Шар Планина',
  'Šar Mountains National Park',
  'relation',
  11136950,
  extensions.ST_Multi(extensions.ST_SetSRID(extensions.ST_GeomFromGeoJSON('{"type": "MultiPolygon", "coordinates": [[[[20.7137422, 41.8649314], [20.7367802, 41.8572909], [20.7278519, 41.8472487], [20.741447, 41.8391971], [20.7431254, 41.8306388], [20.7305083, 41.828976], [20.717884, 41.8161901], [20.730341, 41.7979979], [20.725683, 41.7897783], [20.7488231, 41.7786125], [20.7427006, 41.7678531], [20.7630424, 41.7485811], [20.8171468, 41.7515813], [20.8207303, 41.7626741], [20.8562427, 41.7917175], [20.8496655, 41.7997932], [20.8664376, 41.8192111], [20.8626962, 41.8357667], [20.8807133, 41.8424389], [20.8746476, 41.8518999], [20.8819432, 41.8623623], [20.8671803, 41.8785486], [20.8847971, 41.8831178], [20.8951007, 41.892273], [20.8953472, 41.9020978], [20.9022487, 41.9036663], [20.9004741, 41.913471], [20.907277, 41.9134526], [20.9063644, 41.9241233], [20.8952923, 41.930509], [20.9132738, 41.9424646], [20.908639, 41.9609283], [20.9156597, 41.9749173], [20.9271607, 41.9791315], [20.9286416, 41.9889391], [20.917506, 41.996254], [20.9284405, 41.9981177], [20.9316951, 42.0177176], [20.9483571, 42.0148844], [20.954494, 42.0217234], [20.9872384, 42.0293744], [20.9844704, 42.0384748], [20.9928389, 42.0367218], [20.9993834, 42.0507766], [21.0061426, 42.0483866], [21.0280151, 42.0581999], [21.0238308, 42.0692527], [21.0395033, 42.0723033], [21.0679343, 42.0940279], [21.0751261, 42.112544], [21.082953, 42.1156203], [21.0842419, 42.1290183], [21.0981959, 42.1302512], [21.0998397, 42.1396848], [21.1108808, 42.1375894], [21.1288988, 42.1541194], [21.1764565, 42.173268], [21.1711747, 42.1868995], [21.1606063, 42.1975195], [21.1038827, 42.2059531], [21.0614746, 42.1814167], [21.0264377, 42.1522535], [20.9200076, 42.1285847], [20.9144863, 42.1152113], [20.8915417, 42.097442], [20.8432237, 42.0986164], [20.8341449, 42.0859691], [20.7854467, 42.0794608], [20.7859855, 42.0717542], [20.7582122, 42.0534054], [20.7635509, 42.0408328], [20.748154, 42.025705], [20.7487608, 41.9823769], [20.7671184, 41.9627601], [20.7660317, 41.9536255], [20.7547433, 41.9467817], [20.7765241, 41.9184854], [20.740466, 41.8927997], [20.7279727, 41.8642769], [20.7137422, 41.8649314]]]]}'), 4326))
);

insert into public.protected_areas (id, kind, name_mk, name_en, osm_type, osm_id, geom)
values (
  'ezerani',
  'strict',
  'Парк на природата Езерани',
  'Ezerani Nature Park',
  'way',
  1314953660,
  extensions.ST_Multi(extensions.ST_SetSRID(extensions.ST_GeomFromGeoJSON('{"type": "MultiPolygon", "coordinates": [[[[20.9924313, 41.0095283], [21.007507, 41.0006796], [21.0420381, 40.9987131], [21.0387057, 41.0085951], [21.0212659, 41.0117161], [21.0218786, 41.0210635], [21.014302, 41.0208267], [21.0117167, 41.0091112], [20.9924313, 41.0095283]]]]}'), 4326))
);

create index protected_areas_geom_gix on public.protected_areas using gist (geom);

create or replace function public.protected_area_at(p_lat double precision, p_lng double precision)
returns text
language sql
stable
security definer
set search_path = public, extensions
as $$
  select id
  from public.protected_areas
  where extensions.ST_Covers(
    geom,
    extensions.ST_SetSRID(extensions.ST_MakePoint(p_lng, p_lat), 4326)
  )
  order by case when kind = 'strict' then 0 else 1 end
  limit 1;
$$;

revoke all on function public.protected_area_at(double precision, double precision) from public;
grant execute on function public.protected_area_at(double precision, double precision) to anon, authenticated, service_role;

create table public.spot_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  name text not null check (char_length(name) between 3 and 60),
  category text not null,
  subcategories text[] not null default '{}',
  seasons text[] not null default '{}',
  story text not null check (char_length(story) between 20 and 2000),
  story_lang text not null check (story_lang in ('mk', 'en')),
  name_mk text,
  name_en text,
  description_mk text,
  description_en text,
  description_mk_status text not null check (description_mk_status in ('author', 'machine')),
  description_en_status text not null check (description_en_status in ('author', 'machine')),
  alt_mk text not null,
  alt_en text not null,
  lat double precision not null check (lat between 40.8 and 42.4),
  lng double precision not null check (lng between 20.4 and 23.1),
  photo_paths text[] not null default '{}',
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  decided_by uuid references auth.users (id)
);

alter table public.spot_submissions enable row level security;

create policy submissions_owner_read on public.spot_submissions
for select to authenticated
using (user_id = auth.uid() or public.is_admin());

grant select on public.spot_submissions to authenticated;

create or replace function public.consume_rate_limit(p_bucket text, p_max int)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  window_at timestamptz := date_trunc('day', now());
  next_count int;
begin
  insert into public.rate_limits (bucket, window_start, count)
  values (p_bucket, window_at, 1)
  on conflict (bucket, window_start)
  do update set count = public.rate_limits.count + 1
  returning count into next_count;
  return next_count <= p_max;
end;
$$;

revoke all on function public.consume_rate_limit(text, int) from public;
grant execute on function public.consume_rate_limit(text, int) to service_role;

create or replace function public.create_spot_submission(
  p_user_id uuid,
  p_ip_hash text,
  p_name text,
  p_category text,
  p_subcategories text[],
  p_seasons text[],
  p_story text,
  p_story_lang text,
  p_alt_mk text,
  p_alt_en text,
  p_lat double precision,
  p_lng double precision,
  p_trusted boolean
)
returns uuid
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  new_id uuid;
  per_user int := case when p_trusted then 10 else 3 end;
begin
  if p_user_id is null then
    raise exception 'sign in required' using errcode = '42501';
  end if;
  if public.protected_area_at(p_lat, p_lng) is not null then
    raise exception 'protected area' using errcode = '23514';
  end if;
  if not public.consume_rate_limit('submission:user:' || p_user_id::text, per_user) then
    raise exception 'rate limit' using errcode = '53400';
  end if;
  if p_ip_hash is not null and length(p_ip_hash) > 0
     and not public.consume_rate_limit('submission:ip:' || p_ip_hash, 10) then
    raise exception 'rate limit' using errcode = '53400';
  end if;
  insert into public.spot_submissions (
    user_id, name, category, subcategories, seasons, story, story_lang,
    name_mk, name_en, description_mk, description_en,
    description_mk_status, description_en_status,
    alt_mk, alt_en, lat, lng
  ) values (
    p_user_id, p_name, p_category, coalesce(p_subcategories, '{}'), coalesce(p_seasons, '{}'),
    p_story, p_story_lang,
    case when p_story_lang = 'mk' then p_name else null end,
    case when p_story_lang = 'en' then p_name else null end,
    case when p_story_lang = 'mk' then p_story else null end,
    case when p_story_lang = 'en' then p_story else null end,
    case when p_story_lang = 'mk' then 'author' else 'machine' end,
    case when p_story_lang = 'en' then 'author' else 'machine' end,
    p_alt_mk, p_alt_en, p_lat, p_lng
  )
  returning id into new_id;
  return new_id;
end;
$$;

revoke all on function public.create_spot_submission(uuid, text, text, text, text[], text[], text, text, text, text, double precision, double precision, boolean) from public;
grant execute on function public.create_spot_submission(uuid, text, text, text, text[], text[], text, text, text, text, double precision, double precision, boolean) to service_role;

create or replace function public.decide_spot_submission(p_id uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'admin only' using errcode = '42501';
  end if;
  if p_status not in ('approved', 'rejected') then
    raise exception 'bad status' using errcode = '23514';
  end if;
  update public.spot_submissions
  set status = p_status, decided_at = now(), decided_by = auth.uid()
  where id = p_id and status = 'pending';
  if not found then
    raise exception 'not pending' using errcode = '02000';
  end if;
end;
$$;

revoke all on function public.decide_spot_submission(uuid, text) from public;
grant execute on function public.decide_spot_submission(uuid, text) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('spot-submissions', 'spot-submissions', false, 2097152, array['image/webp']::text[])
on conflict (id) do update set
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types,
  public = false;

drop policy if exists "Users upload their submission photos" on storage.objects;
create policy "Users upload their submission photos"
on storage.objects
for insert to authenticated
with check (
  bucket_id = 'spot-submissions'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users read their submission photos" on storage.objects;
create policy "Users read their submission photos"
on storage.objects
for select to authenticated
using (
  bucket_id = 'spot-submissions'
  and (
    (storage.foldername(name))[1] = auth.uid()::text
    or public.is_admin()
  )
);
