-- «Аяз ата мен Ақшақар» ойынының кестелері мен функциялары.
-- Тек arqan_ деп басталатын жаңа нәрселер қосылады, KUANMATH кестелеріне тимейді.
-- Қайта іске қосуға болады.

create table if not exists public.arqan_rooms (
  room text primary key,
  status text not null default 'lobby',      -- lobby | playing | paused | finished
  game int not null default 0,
  q_no int not null default 0,
  total int not null default 0,
  question jsonb,                            -- {t, o, f} (дұрыс жауабы жоқ)
  score_a int not null default 0,            -- Аяз ата
  score_b int not null default 0,            -- Ақшақар
  ok_a boolean, ok_b boolean,                -- осы сұраққа берген жауабы
  correct smallint,                          -- екеуі де жауап бергенде ғана ашылады
  ver bigint not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.arqan_private (
  room text primary key references public.arqan_rooms(room) on delete cascade,
  host_key text not null,
  questions jsonb not null default '[]',
  seen_a timestamptz, seen_b timestamptz
);

create table if not exists public.arqan_answers (
  room text not null references public.arqan_rooms(room) on delete cascade,
  game int not null, q_no int not null, team text not null,
  pick smallint not null, ok boolean not null,
  at timestamptz not null default now(),
  primary key (room, game, q_no, team)       -- бір сұраққа бір командадан бір ғана жауап
);

alter table public.arqan_rooms enable row level security;
alter table public.arqan_private enable row level security;
alter table public.arqan_answers enable row level security;
revoke all on public.arqan_rooms, public.arqan_private, public.arqan_answers from anon, authenticated;
grant select on public.arqan_rooms to anon, authenticated;
drop policy if exists arqan_rooms_read on public.arqan_rooms;
create policy arqan_rooms_read on public.arqan_rooms for select to anon, authenticated using (true);

create or replace function public.arqan_state(p_room text, p_who text default '')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r jsonb; p public.arqan_private;
begin
  if p_who = 'a' then update public.arqan_private set seen_a = now() where room = p_room;
  elsif p_who = 'b' then update public.arqan_private set seen_b = now() where room = p_room; end if;
  select to_jsonb(x) into r from public.arqan_rooms x where x.room = p_room;
  if r is null then return null; end if;
  select * into p from public.arqan_private where room = p_room;
  return r || jsonb_build_object(
    'on_a', coalesce(p.seen_a > now() - interval '12 seconds', false),
    'on_b', coalesce(p.seen_b > now() - interval '12 seconds', false));
end $$;

create or replace function public.arqan_host(p_room text, p_key text, p_action text, p_data jsonb default '{}')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.arqan_rooms; p public.arqan_private; n int;
begin
  if p_room !~ '^[a-z0-9]{4,12}$' or length(p_key) not between 6 and 40 then raise exception 'bad_room'; end if;

  if p_action = 'open' then
    delete from public.arqan_rooms where updated_at < now() - interval '60 days';
    insert into public.arqan_rooms(room) values (p_room) on conflict do nothing;
    insert into public.arqan_private(room, host_key) values (p_room, p_key) on conflict do nothing;
  end if;

  select * into r from public.arqan_rooms where room = p_room for update;
  select * into p from public.arqan_private where room = p_room;
  if p.host_key is distinct from p_key then raise exception 'bad_key'; end if;

  if p_action = 'start' then
    n := jsonb_array_length(p_data->'questions');
    if n not between 1 and 200 or length(p_data::text) > 200000 then raise exception 'bad_questions'; end if;
    update public.arqan_private set questions = p_data->'questions' where room = p_room;
    update public.arqan_rooms set status = 'playing', game = r.game + 1, q_no = 1, total = n,
      question = (p_data->'questions'->0) - 'c', score_a = 0, score_b = 0,
      ok_a = null, ok_b = null, correct = null where room = p_room;
  elsif p_action = 'pause' and r.status = 'playing' then
    update public.arqan_rooms set status = 'paused' where room = p_room;
  elsif p_action = 'resume' and r.status = 'paused' then
    update public.arqan_rooms set status = 'playing' where room = p_room;
  elsif p_action = 'next' and r.status in ('playing', 'paused') and r.q_no = (p_data->>'q_no')::int then
    -- q_no салыстыру: екі рет басылса да бір ғана сұраққа жылжиды
    if r.q_no >= r.total then
      update public.arqan_rooms set status = 'finished' where room = p_room;
    else
      update public.arqan_rooms set status = 'playing', q_no = r.q_no + 1, question = (p.questions->r.q_no) - 'c',
        ok_a = null, ok_b = null, correct = null where room = p_room;
    end if;
  elsif p_action = 'finish' and r.status in ('playing', 'paused') then
    update public.arqan_rooms set status = 'finished' where room = p_room;
  elsif p_action = 'reset' then
    update public.arqan_rooms set status = 'lobby', q_no = 0, total = 0, question = null, score_a = 0, score_b = 0,
      ok_a = null, ok_b = null, correct = null where room = p_room;
  end if;

  if p_action <> 'open' then
    update public.arqan_rooms set ver = ver + 1, updated_at = now() where room = p_room;
  end if;
  return public.arqan_state(p_room);
end $$;

create or replace function public.arqan_answer(p_room text, p_team text, p_game int, p_q int, p_pick int)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.arqan_rooms; c int; good boolean; n int;
begin
  if p_team not in ('a', 'b') or p_pick not between 0 and 3 then raise exception 'bad_answer'; end if;
  select * into r from public.arqan_rooms where room = p_room for update;
  if r.room is null or r.status <> 'playing' or r.game <> p_game or r.q_no <> p_q then
    return jsonb_build_object('accepted', false, 'state', public.arqan_state(p_room, p_team));
  end if;
  select (questions->(p_q - 1)->>'c')::int into c from public.arqan_private where room = p_room;
  good := (c = p_pick);
  insert into public.arqan_answers(room, game, q_no, team, pick, ok)
    values (p_room, p_game, p_q, p_team, p_pick, good) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 1 then
    update public.arqan_rooms set
      ok_a = case when p_team = 'a' then good else ok_a end,
      ok_b = case when p_team = 'b' then good else ok_b end,
      score_a = score_a + (p_team = 'a' and good)::int,
      score_b = score_b + (p_team = 'b' and good)::int,
      correct = case when (p_team = 'a' and ok_b is not null) or (p_team = 'b' and ok_a is not null) then c end,
      ver = ver + 1, updated_at = now()
    where room = p_room;
  end if;
  return jsonb_build_object('accepted', n = 1, 'state', public.arqan_state(p_room, p_team));
end $$;

grant execute on function public.arqan_state(text, text) to anon, authenticated;
grant execute on function public.arqan_host(text, text, text, jsonb) to anon, authenticated;
grant execute on function public.arqan_answer(text, text, int, int, int) to anon, authenticated;

do $$ begin
  alter publication supabase_realtime add table public.arqan_rooms;
exception when duplicate_object or undefined_object then null; end $$;

notify pgrst, 'reload schema';
select 'Дайын! Ойын іске қосылды.' as "нәтиже";
