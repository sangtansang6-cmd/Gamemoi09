alter table tq_online.races add column course text not null default 'straight400';
create or replace function public.tq_online_request(p_action text,p_room text default null,p_token text default null,p_pose jsonb default null)
returns jsonb language plpgsql security invoker set search_path = '' as $fn$
declare
 v_room text; v_token text; v_hash text; v_id integer; v_seen timestamptz;
 v_pose jsonb; v_count integer; v_players jsonb;
begin
 if p_action not in ('create','join','sync','leave') then return jsonb_build_object('error','Yêu cầu không hợp lệ'); end if;
 perform pg_advisory_xact_lock(19202619);
 delete from tq_online.members where seen_at < now()-interval '45 seconds';
 delete from tq_online.rooms r where not exists(select 1 from tq_online.members m where m.room=r.code);
 if p_action='create' then
   if (select count(*) from tq_online.rooms)>=64 then return jsonb_build_object('error','Máy chủ đã đầy'); end if;
   loop
     v_room:=upper(substr(replace(gen_random_uuid()::text,'-',''),1,8));
     insert into tq_online.rooms(code) values(v_room) on conflict do nothing;
     if found then exit; end if;
   end loop;
 elsif p_action='join' then
   v_room:=p_room;
   if v_room is null or v_room !~ '^[A-F0-9]{8}$' or not exists(select 1 from tq_online.rooms r where r.code=v_room) then return jsonb_build_object('error','Phòng không tồn tại hoặc đã hết hạn'); end if;
   if (select count(*) from tq_online.members m where m.room=v_room)>=8 then return jsonb_build_object('error','Phòng đã đủ người'); end if;
 else
   if p_room is null or p_room !~ '^[A-F0-9]{8}$' or p_token is null or p_token !~ '^[a-f0-9]{48}$' then return jsonb_build_object('error','Phiên không hợp lệ'); end if;
   v_room:=p_room;v_hash:=encode(sha256(convert_to(p_token,'UTF8')),'hex');
   select player_id,seen_at into v_id,v_seen from tq_online.members m where m.room=v_room and m.token_hash=v_hash;
   if not found then return jsonb_build_object('error','Phiên đã hết hạn'); end if;
   if p_action='leave' then
     delete from tq_online.members m where m.room=v_room and m.token_hash=v_hash;
     delete from tq_online.rooms r where r.code=v_room and not exists(select 1 from tq_online.members m where m.room=r.code);
     return jsonb_build_object('ok',true);
   end if;
   if p_pose is null or jsonb_typeof(p_pose)<>'object' or not (p_pose ?& array['zone','mode','x','y','z','yaw']) or p_pose->>'zone' not in ('city','race','race10','hidden') or p_pose->>'mode' not in ('walk','bike','car') or jsonb_typeof(p_pose->'x')<>'number' or jsonb_typeof(p_pose->'y')<>'number' or jsonb_typeof(p_pose->'z')<>'number' or jsonb_typeof(p_pose->'yaw')<>'number' then return jsonb_build_object('error','Trạng thái không hợp lệ'); end if;
   if abs((p_pose->>'x')::numeric)>3000 or abs((p_pose->>'z')::numeric)>(case when p_pose->>'zone'='race10' then 5200 else 3000 end) or abs((p_pose->>'y')::numeric)>100 or abs((p_pose->>'yaw')::numeric)>1000000 then return jsonb_build_object('error','Trạng thái không hợp lệ'); end if;
   v_pose:=jsonb_build_object('zone',p_pose->>'zone','mode',p_pose->>'mode','x',round((p_pose->>'x')::numeric,2),'y',round((p_pose->>'y')::numeric,2),'z',round((p_pose->>'z')::numeric,2),'yaw',(p_pose->>'yaw')::numeric);
   if now()-v_seen>=interval '500 milliseconds' then update tq_online.members m set pose=v_pose,seen_at=now() where m.room=v_room and m.token_hash=v_hash; end if;
   select count(*) into v_count from tq_online.members m where m.room=v_room;
   select coalesce(jsonb_agg(jsonb_build_object('id',m.player_id)||m.pose),'[]'::jsonb) into v_players from tq_online.members m where m.room=v_room and m.token_hash<>v_hash and m.pose is not null and m.pose->>'zone'<>'hidden';
   return jsonb_build_object('players',v_players,'count',v_count);
 end if;
 v_token:=replace(gen_random_uuid()::text,'-','')||substr(replace(gen_random_uuid()::text,'-',''),1,16);
 v_hash:=encode(sha256(convert_to(v_token,'UTF8')),'hex');
 update tq_online.rooms r set next_id=r.next_id+1 where r.code=v_room returning next_id-1 into v_id;
 insert into tq_online.members(room,token_hash,player_id) values(v_room,v_hash,v_id);
 return jsonb_build_object('room',v_room,'token',v_token,'id',v_id);
end;
$fn$;
revoke execute on function public.tq_online_request(text,text,text,jsonb) from public, anon, authenticated;
grant execute on function public.tq_online_request(text,text,text,jsonb) to service_role;

create or replace function public.tq_online_race_request(p_action text,p_room text,p_token text,p_pose jsonb,p_round text default null,p_finished boolean default false)
returns jsonb language plpgsql security invoker set search_path='' as $fn$
declare v_base jsonb; v_id integer; v_r tq_online.races%rowtype; v_part integer[]; v_now timestamptz; v_results jsonb;
begin
 if p_action not in ('sync','race-start') then return jsonb_build_object('error','Yêu cầu không hợp lệ');end if;
 v_base:=public.tq_online_request('sync',p_room,p_token,p_pose);
 if v_base ? 'error' then return v_base;end if;
 v_now:=clock_timestamp();
 select m.player_id into v_id from tq_online.members m where m.room=p_room and m.token_hash=encode(sha256(convert_to(p_token,'UTF8')),'hex');
 if not found then return jsonb_build_object('error','Phiên đã hết hạn');end if;
 select * into v_r from tq_online.races r where r.room=p_room and r.course='straight10000';
 if p_action='race-start' then
  if p_pose->>'zone'<>'race10' or p_pose->>'mode' not in ('car','bike') then return jsonb_build_object('error','Cần vào khu đua trong game');end if;
  if v_r.round_id is not null and v_now<v_r.starts_at+interval '1800 seconds' and (select count(*) from jsonb_object_keys(v_r.results))<cardinality(v_r.participants) then return jsonb_build_object('error','Phòng đang có lượt đua');end if;
  select array_agg(m.player_id order by m.player_id) into v_part from tq_online.members m where m.room=p_room and m.pose->>'zone'='race10' and m.pose->>'mode' in ('car','bike');
  if coalesce(cardinality(v_part),0)<2 or not(v_id=any(v_part)) then return jsonb_build_object('error','Cần ít nhất hai người ở khu đua');end if;
  insert into tq_online.races(room,starts_at,participants,course) values(p_room,v_now+interval '8 seconds',v_part,'straight10000')
  on conflict(room) do update set round_id=gen_random_uuid(),starts_at=excluded.starts_at,participants=excluded.participants,results='{}'::jsonb,course='straight10000' returning * into v_r;
 elsif v_r.round_id is not null and v_id=any(v_r.participants) and p_finished is true and p_round=v_r.round_id::text and v_now>=v_r.starts_at and v_now<v_r.starts_at+interval '1800 seconds' and not (v_r.results ? v_id::text) and p_pose->>'zone'='race10' and p_pose->>'mode' in ('car','bike') and (p_pose->>'x')::numeric between 1593.5 and 1606.5 and (p_pose->>'z')::numeric between -5100 and -5000 then
  update tq_online.races r set results=r.results||jsonb_build_object(v_id::text,round(extract(epoch from(v_now-r.starts_at))*1000)) where r.room=p_room returning * into v_r;
 end if;
 if v_r.round_id is null or v_now>=v_r.starts_at+interval '1800 seconds' then return v_base||jsonb_build_object('race',null);end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',key::int,'ms',value::numeric) order by value::numeric,key),'[]'::jsonb) into v_results from jsonb_each_text(v_r.results);
 return v_base||jsonb_build_object('race',jsonb_build_object('course','straight10000','id',v_r.round_id,'startMs',round(extract(epoch from v_r.starts_at)*1000),'serverMs',round(extract(epoch from v_now)*1000),'participants',to_jsonb(v_r.participants),'results',v_results));
end;
$fn$;
revoke execute on function public.tq_online_race_request(text,text,text,jsonb,text,boolean) from public,anon,authenticated;
grant execute on function public.tq_online_race_request(text,text,text,jsonb,text,boolean) to service_role;
