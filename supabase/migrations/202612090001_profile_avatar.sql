alter table oa_profile.preferences
  add column if not exists avatar_id text not null default 'mascot_2'
  check (avatar_id in ('mascot_1', 'mascot_2', 'mascot_3', 'mascot_4'));

create or replace function public.oa_save_profile(
  display_name text,
  bio text,
  avatar_id text
) returns void
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if auth.uid() is null
    or char_length(trim(display_name)) not between 1 and 40
    or char_length(bio) > 180
    or avatar_id is null
    or avatar_id not in ('mascot_1', 'mascot_2', 'mascot_3', 'mascot_4') then
    raise exception 'Check your profile details';
  end if;

  insert into oa_profile.preferences (member_id, display_name, bio, avatar_id)
  values (auth.uid(), trim(display_name), trim(bio), avatar_id)
  on conflict (member_id) do update
    set display_name = excluded.display_name,
        bio = excluded.bio,
        avatar_id = excluded.avatar_id;
end
$function$;

grant execute on function public.oa_save_profile(text, text, text) to authenticated;
