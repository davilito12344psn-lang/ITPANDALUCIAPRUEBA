-- Align role resolution with active subscription tiers and allow anonymous access only to public catalog services.
-- Security-definer functions use fixed search_path and tightly scoped EXECUTE grants.

create or replace function private.mi_rol_plataforma()
returns text language sql stable security definer
set search_path = pg_catalog, public, private, auth
as $$
 select case
  when auth.uid() is null then 'no_registrado'
  when private.es_propietario() and coalesce(auth.jwt()->>'aal','aal1')='aal2' then 'propietario'
  when private.es_administrador() then 'administrador'
  when exists (select 1 from public.business_accounts ba where ba.status='active' and (ba.owner_user_id=auth.uid() or private.es_miembro_gestoria_activa(ba.id)))
    or exists (select 1 from private.user_plan_assignments a where a.user_id=auth.uid() and a.plan_code='gestoria' and a.status='active' and a.starts_at<=now() and (a.ends_at is null or a.ends_at>now()))
    or exists (select 1 from public.user_subscriptions us where us.user_id=auth.uid() and us.plan_code='gestoria' and us.status='active' and (us.starts_at is null or us.starts_at<=now()) and (us.ends_at is null or us.ends_at>now())) then 'gestoria'
  when exists (select 1 from private.user_plan_assignments a where a.user_id=auth.uid() and a.plan_code='profesional' and a.status='active' and a.starts_at<=now() and (a.ends_at is null or a.ends_at>now()))
    or exists (select 1 from public.user_subscriptions us where us.user_id=auth.uid() and us.plan_code='profesional' and us.status='active' and (us.starts_at is null or us.starts_at<=now()) and (us.ends_at is null or us.ends_at>now())) then 'profesional'
  when exists (select 1 from private.user_plan_assignments a where a.user_id=auth.uid() and a.plan_code='autonomo' and a.status='active' and a.starts_at<=now() and (a.ends_at is null or a.ends_at>now()))
    or exists (select 1 from public.user_subscriptions us where us.user_id=auth.uid() and us.plan_code='autonomo' and us.status='active' and (us.starts_at is null or us.starts_at<=now()) and (us.ends_at is null or us.ends_at>now())) then 'autonomo'
  when exists (select 1 from private.user_plan_assignments a where a.user_id=auth.uid() and a.plan_code='premium' and a.status='active' and a.starts_at<=now() and (a.ends_at is null or a.ends_at>now()))
    or exists (select 1 from public.user_subscriptions us where us.user_id=auth.uid() and us.plan_code='premium' and us.status='active' and (us.starts_at is null or us.starts_at<=now()) and (us.ends_at is null or us.ends_at>now())) then 'premium'
  when exists (select 1 from private.user_plan_assignments a where a.user_id=auth.uid() and a.plan_code='particular' and a.status='active' and a.starts_at<=now() and (a.ends_at is null or a.ends_at>now()))
    or exists (select 1 from public.user_subscriptions us where us.user_id=auth.uid() and us.plan_code='particular' and us.status='active' and (us.starts_at is null or us.starts_at<=now()) and (us.ends_at is null or us.ends_at>now())) then 'usuario'
  when exists (select 1 from public.perfiles p where p.id=auth.uid() and lower(coalesce(p.rango,''))='usuario') then 'usuario'
  else 'registrado'
 end
$$;

create or replace function private.user_meets_service_access_class(p_service_key text,p_access_class text)
returns boolean language sql stable security definer
set search_path = pg_catalog, public, private, auth
as $$
 select case
  when private.es_propietario() and coalesce(auth.jwt()->>'aal','aal1')='aal2' then true
  when private.es_administrador() then true
  when p_access_class='public' then true
  when p_access_class='admin' then false
  when p_service_key in ('personal_tax_tools','personal_vault','personal_reports','document_templates') then private.user_has_plan_entitlement(auth.uid(),'personal_tools')
  when p_service_key='irpf_advanced' then private.user_has_plan_entitlement(auth.uid(),'advanced_irpf')
  when p_service_key='priority_support' then private.user_has_plan_entitlement(auth.uid(),'priority_support')
  when p_service_key in ('regional_simulators','tax_assistant','inheritance_tools','itp_tools','immigration_casework') then private.user_has_plan_entitlement(auth.uid(),'premium_calculators')
  when p_service_key in ('agrarian_tools','autonomo_exercise_history','autonomo_fiscal_calendar','autonomo_obligation_control','autonomo_tax_models') then private.user_has_plan_entitlement(auth.uid(),'self_employed_tools')
  when p_service_key='corporate_tax_tools' then private.user_has_plan_entitlement(auth.uid(),'sociedades')
  when p_service_key='professional_analysis' then private.user_has_plan_entitlement(auth.uid(),'professional_tools')
  when p_service_key='professional_reports' then private.user_has_plan_entitlement(auth.uid(),'reports')
  when p_service_key in ('client_case_management','client_directory') then private.user_has_plan_entitlement(auth.uid(),'client_management')
    and exists(select 1 from public.business_accounts ba where ba.status='active' and ba.plan_code='gestoria' and (ba.owner_user_id=auth.uid() or private.es_miembro_gestoria_activa(ba.id)))
  when p_service_key='team_management' then private.user_has_plan_entitlement(auth.uid(),'team_management')
    and exists(select 1 from public.business_accounts ba where ba.status='active' and ba.plan_code='gestoria' and (ba.owner_user_id=auth.uid() or private.es_miembro_gestoria_activa(ba.id)))
  when p_access_class='paid' then private.user_has_plan_entitlement(auth.uid(),'personal_tools')
  when p_access_class='premium' then private.user_has_plan_entitlement(auth.uid(),'premium_calculators')
  when p_access_class='professional' then private.user_has_plan_entitlement(auth.uid(),'professional_tools')
  when p_access_class='business' then private.user_has_plan_entitlement(auth.uid(),'client_management')
  else false
 end
$$;

create or replace function public.puede_usar_servicio(p_service_key text,p_action text default 'view')
returns boolean language sql stable security definer
set search_path = pg_catalog, public, private, auth
as $$
 select exists (
  select 1 from public.service_catalog sc
  where sc.service_key=p_service_key and sc.is_active
   and private.user_meets_service_access_class(sc.service_key,sc.access_class)
   and (
    exists(select 1 from public.role_permissions rp where rp.service_key=sc.service_key and rp.role_key=private.mi_rol_plataforma()
     and case p_action when 'view' then rp.can_view when 'create' then rp.can_create when 'update' then rp.can_update
       when 'delete' then rp.can_delete when 'download' then rp.can_download when 'manage' then rp.can_manage else false end)
    or (auth.uid() is not null and exists(select 1 from public.user_service_overrides uo where uo.user_id=auth.uid()
      and uo.service_key=sc.service_key and (uo.expires_at is null or uo.expires_at>now())
      and case p_action when 'view' then uo.can_view when 'create' then uo.can_create when 'update' then uo.can_update
        when 'delete' then uo.can_delete when 'download' then uo.can_download when 'manage' then uo.can_update else false end))
   )
 )
$$;

create or replace function public.owner_assign_member_access(
 p_actor_user_id uuid,p_target_user_id uuid,p_rank text,p_plan_code text default 'keep',
 p_plan_status text default 'pending',p_payment_verified boolean default false
) returns jsonb language plpgsql security definer
set search_path = pg_catalog, public, private, auth
as $$
declare v_application_id uuid; v_application_status text; v_level text;
begin
 if p_actor_user_id is null or not exists(select 1 from public.owner_registry where user_id=p_actor_user_id) then
  raise exception 'Solo el propietario designado puede asignar rangos.' using errcode='42501';
 end if;
 if p_target_user_id is null or p_target_user_id=p_actor_user_id then raise exception 'Cuenta de destino no válida.' using errcode='22023'; end if;
 if p_rank not in ('registrado','usuario','cliente','premium','profesional','administrador') then raise exception 'Rango no permitido.' using errcode='22023'; end if;
 if p_plan_code not in ('keep','free','particular','premium','autonomo','profesional','gestoria') then raise exception 'Plan no válido.' using errcode='22023'; end if;
 if p_plan_code not in ('keep','free') and p_plan_status not in ('pending','active','suspended','cancelled','expired') then raise exception 'Estado de plan no válido.' using errcode='22023'; end if;
 if p_plan_code not in ('keep','free') and p_plan_status='active' and p_payment_verified is not true then raise exception 'Debe verificarse el pago antes de activar el plan.' using errcode='42501'; end if;
 if exists(select 1 from public.owner_registry where user_id=p_target_user_id) then raise exception 'La cuenta propietaria está protegida.' using errcode='42501'; end if;
 if not exists(select 1 from public.perfiles where id=p_target_user_id) then raise exception 'No se ha encontrado la cuenta seleccionada.' using errcode='P0002'; end if;
 if p_rank='profesional' then
  select id,status into v_application_id,v_application_status from public.professional_applications where user_id=p_target_user_id order by submitted_at desc limit 1 for update;
  if v_application_id is null then raise exception 'La persona debe presentar primero una solicitud Profesional.' using errcode='P0002'; end if;
  if v_application_status in ('rejected','withdrawn') then raise exception 'La solicitud anterior fue rechazada o retirada. Debe presentar una nueva solicitud.' using errcode='42501'; end if;
  if v_application_status<>'approved' then update public.professional_applications set status='approved',reviewed_by=p_actor_user_id,reviewed_at=now(),review_note='Aprobación realizada por el propietario desde el panel de rangos.' where id=v_application_id; end if;
 end if;
 v_level:=case when p_rank='premium' then 'premium' else 'registrado' end;
 update public.perfiles set es_admin=(p_rank='administrador'),nivel=v_level,rango=p_rank where id=p_target_user_id;
 if p_plan_code='free' then delete from private.user_plan_assignments where user_id=p_target_user_id;
 elsif p_plan_code<>'keep' then
  insert into private.user_plan_assignments(user_id,plan_code,status,starts_at,ends_at,assigned_by,updated_at)
  values(p_target_user_id,p_plan_code,p_plan_status,case when p_plan_status='active' then now() else null end,null,p_actor_user_id,now())
  on conflict(user_id) do update set plan_code=excluded.plan_code,status=excluded.status,starts_at=excluded.starts_at,
   ends_at=excluded.ends_at,assigned_by=excluded.assigned_by,updated_at=now();
 end if;
 return jsonb_build_object('success',true,'user_id',p_target_user_id,'rank',p_rank,
  'plan',coalesce((select plan_code from private.user_plan_assignments where user_id=p_target_user_id),'free'),
  'plan_status',coalesce((select status from private.user_plan_assignments where user_id=p_target_user_id),'free'));
end
$$;

revoke all on function private.mi_rol_plataforma() from public,anon,authenticated;
grant execute on function private.mi_rol_plataforma() to service_role;
revoke all on function private.user_meets_service_access_class(text,text) from public,anon,authenticated;
grant execute on function private.user_meets_service_access_class(text,text) to service_role;
revoke all on function public.puede_usar_servicio(text,text) from public;
grant execute on function public.puede_usar_servicio(text,text) to anon,authenticated,service_role;
revoke all on function public.owner_assign_member_access(uuid,uuid,text,text,text,boolean) from public,anon,authenticated;
grant execute on function public.owner_assign_member_access(uuid,uuid,text,text,text,boolean) to service_role;
