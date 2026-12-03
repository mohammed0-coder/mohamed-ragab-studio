-- CMS media, privacy-respecting live presence, and richer admin analytics.
-- Anonymous presence stores only an ephemeral per-tab UUID and last-seen time.

create table if not exists public.site_presence (
  session_id uuid primary key,
  last_seen timestamptz not null default now()
);

alter table public.site_presence enable row level security;
create index if not exists site_presence_last_seen_idx on public.site_presence (last_seen desc);
revoke all on public.site_presence from anon, authenticated;

create or replace function public.record_site_presence(p_session_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.site_presence(session_id, last_seen)
  values (p_session_id, now())
  on conflict (session_id) do update set last_seen = excluded.last_seen;

  delete from public.site_presence where last_seen < now() - interval '10 minutes';
end;
$$;

revoke all on function public.record_site_presence(uuid) from public;
grant execute on function public.record_site_presence(uuid) to anon, authenticated;

create or replace function public.analytics_summary(p_period text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  now_local timestamp := timezone('Africa/Cairo', now());
  period_start timestamp;
  previous_start timestamp;
  previous_end timestamp;
  bucket_step interval;
  bucket_format text;
  label_text text;
  current_visitors bigint;
  previous_visitors bigint;
  current_views bigint;
  online_users bigint;
  series jsonb;
  page_visits jsonb;
  change_value numeric;
  trend_value text;
begin
  if coalesce((select auth.jwt() -> 'app_metadata' ->> 'role'), '') <> 'admin' then
    raise exception 'forbidden';
  end if;

  case p_period
    when 'day' then period_start := date_trunc('day', now_local); previous_start := period_start - interval '1 day'; bucket_step := interval '1 hour'; bucket_format := 'HH24:00'; label_text := 'اليوم';
    when 'month' then period_start := now_local - interval '30 days'; previous_start := period_start - interval '30 days'; bucket_step := interval '1 day'; bucket_format := 'DD/MM'; label_text := 'آخر 30 يومًا';
    when 'year' then period_start := date_trunc('month', now_local) - interval '11 months'; previous_start := period_start - interval '12 months'; bucket_step := interval '1 month'; bucket_format := 'Mon'; label_text := 'آخر 12 شهرًا';
    else period_start := now_local - interval '6 days'; previous_start := period_start - interval '7 days'; bucket_step := interval '1 day'; bucket_format := 'DD/MM'; label_text := 'آخر 7 أيام';
  end case;
  previous_end := period_start;

  select count(distinct session_id), count(*) into current_visitors, current_views
  from public.analytics_visits where visited_at >= period_start at time zone 'Africa/Cairo' and visited_at < now();
  select count(distinct session_id) into previous_visitors
  from public.analytics_visits where visited_at >= previous_start at time zone 'Africa/Cairo' and visited_at < previous_end at time zone 'Africa/Cairo';
  select count(*) into online_users from public.site_presence where last_seen >= now() - interval '90 seconds';

  if previous_visitors = 0 then change_value := case when current_visitors > 0 then 100 else 0 end;
  else change_value := round(((current_visitors - previous_visitors)::numeric / previous_visitors::numeric) * 100, 1); end if;
  trend_value := case when change_value > 0 then 'up' when change_value < 0 then 'down' else 'stable' end;

  select coalesce(jsonb_agg(to_jsonb(x) order by x.bucket), '[]'::jsonb) into series from (
    select gs as bucket_ts, to_char(gs, bucket_format) as bucket, count(distinct av.session_id)::bigint as visitors, count(av.id)::bigint as views
    from generate_series(period_start, now_local, bucket_step) gs
    left join public.analytics_visits av on av.visited_at >= (gs at time zone 'Africa/Cairo') and av.visited_at < ((gs + bucket_step) at time zone 'Africa/Cairo')
    group by gs
  ) x;

  select jsonb_build_object(
    'projects', count(*) filter (where path = '/projects' or path like '/projects/%'),
    'about', count(*) filter (where path = '/about'),
    'services', count(*) filter (where path = '/services')
  ) into page_visits from public.analytics_visits where visited_at >= period_start at time zone 'Africa/Cairo' and visited_at < now();

  return jsonb_build_object('period', p_period, 'label', label_text, 'currentVisitors', current_visitors, 'previousVisitors', previous_visitors, 'currentViews', current_views, 'onlineUsers', online_users, 'pageVisits', coalesce(page_visits, '{}'::jsonb), 'changePercent', change_value, 'trend', trend_value, 'series', series);
end;
$$;

revoke execute on function public.analytics_summary(text) from public, anon, authenticated;
grant execute on function public.analytics_summary(text) to authenticated;
