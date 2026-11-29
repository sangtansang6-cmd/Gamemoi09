create schema tq_online;
revoke all on schema tq_online from public, anon, authenticated;
grant usage on schema tq_online to service_role;
create table tq_online.rooms (
 code text primary key check (code ~ '^[A-F0-9]{8}$'),
 next_id integer not null default 1,
 created_at timestamptz not null default now()
);
create table tq_online.members (
 room text not null references tq_online.rooms(code) on delete cascade,
 token_hash text not null,
 player_id integer not null,
 seen_at timestamptz not null default now(),
 pose jsonb,
 primary key(room,token_hash),
 unique(room,player_id)
);
create index tq_online_members_seen on tq_online.members(seen_at);
alter table tq_online.rooms enable row level security;
alter table tq_online.members enable row level security;
revoke all on all tables in schema tq_online from public, anon, authenticated;
grant select,insert,update,delete on all tables in schema tq_online to service_role;
create function public.tq_online_request(p_action text,p_room text default null,p_token text default null,p_pose jsonb default null)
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
   if p_pose is null or jsonb_typeof(p_pose)<>'object' or not (p_pose ?& array['zone','mode','x','y','z','yaw']) or p_pose->>'zone' not in ('city','race','hidden') or p_pose->>'mode' not in ('walk','bike','car') or jsonb_typeof(p_pose->'x')<>'number' or jsonb_typeof(p_pose->'y')<>'number' or jsonb_typeof(p_pose->'z')<>'number' or jsonb_typeof(p_pose->'yaw')<>'number' then return jsonb_build_object('error','Trạng thái không hợp lệ'); end if;
   if abs((p_pose->>'x')::numeric)>3000 or abs((p_pose->>'z')::numeric)>3000 or abs((p_pose->>'y')::numeric)>100 or abs((p_pose->>'yaw')::numeric)>1000000 then return jsonb_build_object('error','Trạng thái không hợp lệ'); end if;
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
