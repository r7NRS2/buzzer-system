-- Owner-only recent feedback feed. Safe to apply after database/schema.sql.
create or replace function public.admin_recent_feedback()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_platform_admin() then
    raise exception 'Not authorized' using errcode = '42501';
  end if;

  return coalesce((
    select jsonb_agg(recent.item order by recent.created_at desc)
    from (
      select all_reviews.item, all_reviews.created_at
      from (
        select jsonb_build_object(
          'kind', 'judge',
          'match_id', r.match_id,
          'participant', p.display_name,
          'rating', round((r.fairness + r.responsiveness + r.match_management + r.respectfulness)::numeric / 4, 2),
          'comment', r.comment,
          'created_at', r.created_at
        ) as item, r.created_at
        from public.judge_reviews r
        join public.match_participants p on p.id = r.reviewer_participant_id

        union all

        select jsonb_build_object(
          'kind', 'platform',
          'match_id', r.match_id,
          'participant', p.display_name,
          'rating', round((r.usability + r.performance + r.design + r.fun)::numeric / 4, 2),
          'recommend', r.recommend,
          'comment', r.comment,
          'created_at', r.created_at
        ) as item, r.created_at
        from public.platform_reviews r
        join public.match_participants p on p.id = r.participant_id
      ) all_reviews
      order by all_reviews.created_at desc
      limit 50
    ) recent
  ), '[]'::jsonb);
end;
$$;

revoke all on function public.admin_recent_feedback() from public, anon;
grant execute on function public.admin_recent_feedback() to authenticated;
