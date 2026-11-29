create table tq_online.races (
 room text primary key references tq_online.rooms(code) on delete cascade,
 round_id uuid not null default gen_random_uuid(),
 starts_at timestamptz not null,
 participants integer[] not null,
 results jsonb not null default '{}'::jsonb
);
alter table tq_online.races enable row level security;
revoke all on tq_online.races from public, anon, authenticated;
grant select,insert,update,delete on tq_online.races to service_role;
create function public.tq_online_race_request(p_action text,p_room text,p_token text,p_pose jsonb,p_round text default null,p_finished boolean default false)
returns jsonb language plpgsql security invoker set search_path='' as $fn$
declare v_base jsonb; v_id integer; v_r tq_online.races%rowtype; v_part integer[]; v_now timestamptz; v_results jsonb;
begin
 if p_action not in ('sync','race-start') then return jsonb_build_object('error','Yêu cầu không hợp lệ');end if;
 v_base:=public.tq_online_request('sync',p_room,p_token,p_pose);
 if v_base ? 'error' then return v_base;end if;
 v_now:=clock_timestamp();
 select m.player_id into v_id from tq_online.members m where m.room=p_room and m.token_hash=encode(sha256(convert_to(p_token,'UTF8')),'hex');
 if not found then return jsonb_build_object('error','Phiên đã hết hạn');end if;
 select * into v_r from tq_online.races r where r.room=p_room;
 if p_action='race-start' then
  if p_pose->>'zone'<>'race' or p_pose->>'mode' not in ('car','bike') then return jsonb_build_object('error','Cần vào khu đua trong game');end if;
  if v_r.round_id is not null and v_now<v_r.starts_at+interval '180 seconds' and (select count(*) from jsonb_object_keys(v_r.results))<cardinality(v_r.participants) then return jsonb_build_object('error','Phòng đang có lượt đua');end if;
  select array_agg(m.player_id order by m.player_id) into v_part from tq_online.members m where m.room=p_room and m.pose->>'zone'='race' and m.pose->>'mode' in ('car','bike');
  if coalesce(cardinality(v_part),0)<2 or not(v_id=any(v_part)) then return jsonb_build_object('error','Cần ít nhất hai người ở khu đua');end if;
  insert into tq_online.races(room,starts_at,participants) values(p_room,v_now+interval '8 seconds',v_part)
  on conflict(room) do update set round_id=gen_random_uuid(),starts_at=excluded.starts_at,participants=excluded.participants,results='{}'::jsonb returning * into v_r;
 elsif v_r.round_id is not null and v_id=any(v_r.participants) and p_finished is true and p_round=v_r.round_id::text and v_now>=v_r.starts_at and v_now<v_r.starts_at+interval '180 seconds' and not (v_r.results ? v_id::text) and p_pose->>'zone'='race' and p_pose->>'mode' in ('car','bike') and (p_pose->>'x')::numeric between 1593.5 and 1606.5 and (p_pose->>'z')::numeric between -240 and -200 then
  update tq_online.races r set results=r.results||jsonb_build_object(v_id::text,round(extract(epoch from(v_now-r.starts_at))*1000)) where r.room=p_room returning * into v_r;
 end if;
 if v_r.round_id is null or v_now>=v_r.starts_at+interval '180 seconds' then return v_base||jsonb_build_object('race',null);end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',key::int,'ms',value::numeric) order by value::numeric,key),'[]'::jsonb) into v_results from jsonb_each_text(v_r.results);
 return v_base||jsonb_build_object('race',jsonb_build_object('id',v_r.round_id,'startMs',round(extract(epoch from v_r.starts_at)*1000),'serverMs',round(extract(epoch from v_now)*1000),'participants',to_jsonb(v_r.participants),'results',v_results));
end;
$fn$;
revoke execute on function public.tq_online_race_request(text,text,text,jsonb,text,boolean) from public,anon,authenticated;
grant execute on function public.tq_online_race_request(text,text,text,jsonb,text,boolean) to service_role;
