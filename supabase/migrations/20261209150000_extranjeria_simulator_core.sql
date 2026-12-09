begin;

create schema if not exists private;

create or replace function private.ext_is_premium()
returns boolean language sql stable security definer
set search_path = pg_catalog, public, auth
as $$
  select auth.uid() is not null and exists (
    select 1 from public.perfiles p
    where p.id = auth.uid() and (p.nivel = 'premium' or p.es_admin = true)
  );
$$;

create or replace function private.ext_is_admin_aal2()
returns boolean language sql stable security definer
set search_path = pg_catalog, public, auth
as $$
  select auth.uid() is not null
    and coalesce(auth.jwt()->>'aal','aal1') = 'aal2'
    and exists (select 1 from public.perfiles p where p.id = auth.uid() and p.es_admin = true);
$$;

revoke all on function private.ext_is_premium() from public, anon, authenticated;
revoke all on function private.ext_is_admin_aal2() from public, anon, authenticated;
grant execute on function private.ext_is_premium() to authenticated;
grant execute on function private.ext_is_admin_aal2() to authenticated;

create table if not exists public.ext_procedures (
 id uuid primary key default gen_random_uuid(),
 slug text not null unique check (slug ~ '^[a-z0-9-]{2,80}$'),
 name text not null,
 description text not null default '',
 legal_review_status text not null default 'draft' check (legal_review_status in ('draft','pending_review','approved','rejected','suspended')),
 enabled boolean not null default false,
 version integer not null default 1 check (version > 0),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);

create table if not exists public.ext_requirements (
 id uuid primary key default gen_random_uuid(),
 procedure_id uuid not null references public.ext_procedures(id) on delete cascade,
 requirement_key text not null,
 question text not null,
 explanation text not null default '',
 answer_type text not null default 'select' check (answer_type in ('text','select','yes_no','date','number')),
 options jsonb not null default '[]'::jsonb,
 required_for_assessment boolean not null default true,
 active boolean not null default true,
 sort_order integer not null default 0,
 visibility_condition jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now(),
 unique(procedure_id, requirement_key)
);

create table if not exists public.ext_steps (
 id uuid primary key default gen_random_uuid(),
 procedure_id uuid not null references public.ext_procedures(id) on delete cascade,
 step_order integer not null,
 title text not null,
 instructions text not null,
 responsible_party text,
 official_destination text,
 deadline_rule text,
 warning text,
 active boolean not null default true,
 unique(procedure_id, step_order)
);

create table if not exists public.ext_documents (
 id uuid primary key default gen_random_uuid(),
 procedure_id uuid not null references public.ext_procedures(id) on delete cascade,
 document_code text not null,
 document_name text not null,
 purpose text not null default '',
 provided_by text,
 applicability text not null default 'Pendiente de revisión jurídica',
 how_to_obtain text,
 format_validity text,
 legal_basis text,
 risk_if_missing text,
 evidence_notes text,
 official_url text,
 review_status text not null default 'pending_review' check (review_status in ('pending_review','approved','rejected')),
 active boolean not null default true,
 sort_order integer not null default 0,
 unique(procedure_id, document_code)
);

create table if not exists public.ext_sources (
 id text primary key,
 title text not null,
 source_group text not null,
 source_type text not null default 'official',
 source_url text not null,
 enabled boolean not null default true,
 check_interval_minutes integer not null default 1440,
 last_checked_at timestamptz,
 last_http_status integer,
 last_error text
);

create table if not exists public.ext_citations (
 id uuid primary key default gen_random_uuid(),
 procedure_id uuid not null references public.ext_procedures(id) on delete cascade,
 source_id text references public.ext_sources(id),
 article_ref text not null,
 exact_quote text,
 legal_effect text not null default '',
 source_url text not null,
 legal_review_status text not null default 'pending_review' check (legal_review_status in ('pending_review','approved','rejected','superseded')),
 hash_current boolean not null default false,
 quote_current boolean not null default false,
 reviewed_by uuid references auth.users(id),
 reviewed_at timestamptz,
 review_note text,
 created_at timestamptz not null default now()
);

create table if not exists public.ext_sessions (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 procedure_id uuid not null references public.ext_procedures(id),
 procedure_version integer not null,
 answers jsonb not null default '{}'::jsonb,
 assessment jsonb not null default '{}'::jsonb,
 disclaimer_acknowledged boolean not null default false,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);

create table if not exists public.ext_document_status (
 id uuid primary key default gen_random_uuid(),
 session_id uuid not null references public.ext_sessions(id) on delete cascade,
 document_id uuid not null references public.ext_documents(id),
 user_id uuid not null references auth.users(id) on delete cascade,
 status text not null default 'not_started' check (status in ('not_started','requested','received','expired','needs_correction','not_applicable')),
 notes text not null default '' check (char_length(notes) <= 1000),
 expires_on date,
 updated_at timestamptz not null default now(),
 unique(session_id, document_id)
);

create table if not exists public.ext_legal_events (
 id uuid primary key default gen_random_uuid(),
 source_id text references public.ext_sources(id),
 title text not null,
 summary text not null default '',
 source_url text,
 detected_at timestamptz not null default now(),
 review_status text not null default 'pending_review' check (review_status in ('pending_review','reviewed','not_relevant'))
);

create table if not exists public.ext_monitor_runs (
 id uuid primary key default gen_random_uuid(),
 started_at timestamptz not null default now(),
 finished_at timestamptz,
 status text not null default 'pending',
 sources_checked integer not null default 0,
 sources_changed integer not null default 0,
 errors jsonb not null default '[]'::jsonb
);

create index if not exists ext_requirements_procedure_order_idx on public.ext_requirements(procedure_id, sort_order);
create index if not exists ext_steps_procedure_order_idx on public.ext_steps(procedure_id, step_order);
create index if not exists ext_documents_procedure_order_idx on public.ext_documents(procedure_id, sort_order);
create index if not exists ext_citations_procedure_idx on public.ext_citations(procedure_id);
create index if not exists ext_sessions_user_created_idx on public.ext_sessions(user_id, created_at desc);
create index if not exists ext_document_status_user_idx on public.ext_document_status(user_id, session_id);

alter table public.ext_procedures enable row level security;
alter table public.ext_requirements enable row level security;
alter table public.ext_steps enable row level security;
alter table public.ext_documents enable row level security;
alter table public.ext_sources enable row level security;
alter table public.ext_citations enable row level security;
alter table public.ext_sessions enable row level security;
alter table public.ext_document_status enable row level security;
alter table public.ext_legal_events enable row level security;
alter table public.ext_monitor_runs enable row level security;

drop policy if exists ext_procedures_read on public.ext_procedures;
create policy ext_procedures_read on public.ext_procedures for select to authenticated
using ((enabled = true and legal_review_status = 'approved' and private.ext_is_premium()) or private.ext_is_admin_aal2());
drop policy if exists ext_procedures_admin on public.ext_procedures;
create policy ext_procedures_admin on public.ext_procedures for all to authenticated
using (private.ext_is_admin_aal2()) with check (private.ext_is_admin_aal2());

drop policy if exists ext_requirements_read on public.ext_requirements;
create policy ext_requirements_read on public.ext_requirements for select to authenticated
using (active and exists (select 1 from public.ext_procedures p where p.id=procedure_id and p.enabled and p.legal_review_status='approved') and private.ext_is_premium() or private.ext_is_admin_aal2());
drop policy if exists ext_requirements_admin on public.ext_requirements;
create policy ext_requirements_admin on public.ext_requirements for all to authenticated
using (private.ext_is_admin_aal2()) with check (private.ext_is_admin_aal2());

drop policy if exists ext_steps_read on public.ext_steps;
create policy ext_steps_read on public.ext_steps for select to authenticated
using (active and exists (select 1 from public.ext_procedures p where p.id=procedure_id and p.enabled and p.legal_review_status='approved') and private.ext_is_premium() or private.ext_is_admin_aal2());
drop policy if exists ext_steps_admin on public.ext_steps;
create policy ext_steps_admin on public.ext_steps for all to authenticated
using (private.ext_is_admin_aal2()) with check (private.ext_is_admin_aal2());

drop policy if exists ext_documents_read on public.ext_documents;
create policy ext_documents_read on public.ext_documents for select to authenticated
using (active and review_status='approved' and exists (select 1 from public.ext_procedures p where p.id=procedure_id and p.enabled and p.legal_review_status='approved') and private.ext_is_premium() or private.ext_is_admin_aal2());
drop policy if exists ext_documents_admin on public.ext_documents;
create policy ext_documents_admin on public.ext_documents for all to authenticated
using (private.ext_is_admin_aal2()) with check (private.ext_is_admin_aal2());

drop policy if exists ext_sources_admin on public.ext_sources;
create policy ext_sources_admin on public.ext_sources for all to authenticated
using (private.ext_is_admin_aal2()) with check (private.ext_is_admin_aal2());
drop policy if exists ext_citations_read on public.ext_citations;
create policy ext_citations_read on public.ext_citations for select to authenticated
using ((legal_review_status='approved' and exists (select 1 from public.ext_procedures p where p.id=procedure_id and p.enabled and p.legal_review_status='approved') and private.ext_is_premium()) or private.ext_is_admin_aal2());
drop policy if exists ext_citations_admin on public.ext_citations;
create policy ext_citations_admin on public.ext_citations for all to authenticated
using (private.ext_is_admin_aal2()) with check (private.ext_is_admin_aal2());

drop policy if exists ext_sessions_owner on public.ext_sessions;
create policy ext_sessions_owner on public.ext_sessions for select to authenticated using (user_id=auth.uid() and private.ext_is_premium());
drop policy if exists ext_sessions_insert on public.ext_sessions;
create policy ext_sessions_insert on public.ext_sessions for insert to authenticated
with check (user_id=auth.uid() and disclaimer_acknowledged=true and private.ext_is_premium() and exists(select 1 from public.ext_procedures p where p.id=procedure_id and p.enabled and p.legal_review_status='approved'));
drop policy if exists ext_sessions_admin on public.ext_sessions;
create policy ext_sessions_admin on public.ext_sessions for select to authenticated using (private.ext_is_admin_aal2());

drop policy if exists ext_document_status_owner on public.ext_document_status;
create policy ext_document_status_owner on public.ext_document_status for select to authenticated using (user_id=auth.uid() and private.ext_is_premium());
drop policy if exists ext_document_status_insert on public.ext_document_status;
create policy ext_document_status_insert on public.ext_document_status for insert to authenticated
with check (user_id=auth.uid() and private.ext_is_premium() and exists(select 1 from public.ext_sessions s where s.id=session_id and s.user_id=auth.uid()));
drop policy if exists ext_document_status_update on public.ext_document_status;
create policy ext_document_status_update on public.ext_document_status for update to authenticated
using (user_id=auth.uid() and private.ext_is_premium()) with check (user_id=auth.uid() and private.ext_is_premium());
drop policy if exists ext_document_status_admin on public.ext_document_status;
create policy ext_document_status_admin on public.ext_document_status for select to authenticated using (private.ext_is_admin_aal2());

drop policy if exists ext_legal_events_admin on public.ext_legal_events;
create policy ext_legal_events_admin on public.ext_legal_events for all to authenticated
using (private.ext_is_admin_aal2()) with check (private.ext_is_admin_aal2());
drop policy if exists ext_monitor_runs_admin on public.ext_monitor_runs;
create policy ext_monitor_runs_admin on public.ext_monitor_runs for all to authenticated
using (private.ext_is_admin_aal2()) with check (private.ext_is_admin_aal2());

revoke all on public.ext_procedures, public.ext_requirements, public.ext_steps, public.ext_documents, public.ext_sources, public.ext_citations, public.ext_sessions, public.ext_document_status, public.ext_legal_events, public.ext_monitor_runs from anon, public;
grant select on public.ext_procedures, public.ext_requirements, public.ext_steps, public.ext_documents, public.ext_citations to authenticated;
grant select, insert on public.ext_sessions to authenticated;
grant select, insert, update on public.ext_document_status to authenticated;
grant select, insert, update, delete on public.ext_procedures, public.ext_requirements, public.ext_steps, public.ext_documents, public.ext_sources, public.ext_citations, public.ext_legal_events, public.ext_monitor_runs to authenticated;

insert into public.ext_sources(id,title,source_group,source_type,source_url,enabled,check_interval_minutes)
values
 ('boe-reglamento','BOE · Reglamento de Extranjería','Normativa estatal','official','https://www.boe.es/buscar/act.php?id=BOE-A-2024-24099',true,1440),
 ('ministerio-migraciones','Ministerio de Inclusión · Migraciones','Instrucciones y procedimientos','official','https://www.inclusion.gob.es/web/migraciones',true,1440),
 ('sede-extranjeria','Sede electrónica · Extranjería','Tramitación administrativa','official','https://sede.administracionespublicas.gob.es/',true,1440),
 ('justicia-nacionalidad','Ministerio de Justicia · Nacionalidad','Nacionalidad','official','https://www.mjusticia.gob.es/',true,1440)
on conflict(id) do nothing;

with seed(slug,name,description) as (values
 ('residencia-trabajo','Residencia y trabajo','Orientación para autorizaciones de residencia y trabajo por cuenta ajena o propia. Borrador pendiente de revisión jurídica.'),
 ('familiares','Residencia por vínculo familiar','Identificación inicial del régimen aplicable a familiares. Borrador pendiente de revisión jurídica.'),
 ('estudios','Estancia por estudios y formación','Orientación inicial sobre estancia por estudios y actividades formativas. Borrador pendiente de revisión jurídica.'),
 ('renovacion-modificacion','Renovación y modificación','Identificación de renovación, prórroga o modificación según autorización actual. Borrador pendiente de revisión jurídica.'),
 ('arraigo-circunstancias','Arraigo y circunstancias excepcionales','Orientación inicial para identificar modalidad; no determina elegibilidad. Borrador pendiente de revisión jurídica.'),
 ('nacionalidad-residencia','Nacionalidad española por residencia','Orientación inicial sobre nacionalidad por residencia. Borrador pendiente de revisión jurídica.'),
 ('otros-tramites','NIE, TIE y otros trámites','Identificación de documentos y actuaciones de extranjería. Borrador pendiente de revisión jurídica.')
)
insert into public.ext_procedures(slug,name,description,legal_review_status,enabled)
select slug,name,description,'draft',false from seed
on conflict(slug) do nothing;

with p as (select id,slug from public.ext_procedures)
insert into public.ext_requirements(procedure_id,requirement_key,question,explanation,answer_type,options,sort_order,required_for_assessment)
select p.id,v.key,v.question,v.explanation,v.kind,v.options::jsonb,v.ord,true
from p join (values
 ('residencia-trabajo','work_kind','¿Qué vía de trabajo quieres consultar?','Distinguir autorización inicial, cuenta propia y modificación.','select','["Cuenta ajena","Cuenta propia","Modificar autorización actual","Renovar autorización","No lo sé"]',1),
 ('residencia-trabajo','current_status','¿Tienes autorización de residencia vigente?','Indica la situación actual sin aportar números identificativos.','select','["Sí","No","En renovación","Caducada","No lo sé"]',2),
 ('familiares','relative','¿Qué vínculo tienes con la persona de referencia?','El vínculo y la nacionalidad de esa persona determinan el régimen.','select','["Cónyuge o pareja","Hijo/a o descendiente","Padre/madre o ascendiente","Otro familiar","No lo sé"]',1),
 ('familiares','reference_nationality','¿Qué nacionalidad tiene la persona familiar?','','select','["Española","UE/EEE/Suiza","Extranjera residente en España","No lo sé"]',2),
 ('estudios','study_type','¿Qué actividad vas a realizar?','','select','["Estudios superiores","Educación secundaria","Formación","Movilidad de alumnos","Voluntariado","No lo sé"]',1),
 ('estudios','admission','¿Tienes admisión o matrícula?','','select','["Sí","No","En trámite"]',2),
 ('renovacion-modificacion','permit_type','¿Qué autorización tienes actualmente?','','select','["Cuenta ajena","Cuenta propia","No lucrativa","Estudios","Arraigo/circunstancias excepcionales","Familiar","Otra/no lo sé"]',1),
 ('renovacion-modificacion','expiry','¿Cuándo caduca?','No introduzcas aquí fechas de notificación ni datos identificativos.','select','["Más de tres meses","En los próximos tres meses","Ya ha caducado","No lo sé"]',2),
 ('arraigo-circunstancias','exception_type','¿Qué modalidad quieres consultar?','La modalidad concreta es esencial; no se aplica un plazo genérico a todas.','select','["Arraigo social","Arraigo sociolaboral","Arraigo socioformativo","Arraigo de segunda oportunidad","Arraigo familiar","Otra circunstancia","No lo sé"]',1),
 ('arraigo-circunstancias','presence','¿Cuánto tiempo llevas en España?','La permanencia y sus interrupciones deben verificarse con documentos y regla específica.','select','["Menos de un año","Entre uno y dos años","Dos años o más","No lo sé"]',2),
 ('nacionalidad-residencia','legal_residence','¿Tienes residencia legal en España?','','select','["Sí","No","En renovación","No lo sé"]',1),
 ('nacionalidad-residencia','residence_period','¿Cuánto tiempo llevas con residencia legal?','El plazo exigible depende de nacionalidad y circunstancias.','select','["Menos de un año","Uno a dos años","Dos a cinco años","Cinco a diez años","Diez años o más","No lo sé"]',2),
 ('otros-tramites','need','¿Qué necesitas resolver?','','select','["Obtener NIE","Expedir/renovar TIE","Certificado de registro UE","Certificado de residente/no residente","Cita o expediente","Requerimiento o denegación","No lo sé"]',1),
 ('otros-tramites','notice','¿Tienes una notificación o plazo abierto?','','select','["Sí","No","No lo sé"]',2)
) as v(slug,key,question,explanation,kind,options,ord) on p.slug=v.slug
on conflict(procedure_id,requirement_key) do nothing;

with p as (select id,slug from public.ext_procedures)
insert into public.ext_steps(procedure_id,step_order,title,instructions,responsible_party,official_destination,deadline_rule,warning)
select p.id,v.ord,v.title,v.instructions,v.responsible,v.destination,v.deadline,v.warning
from p join (values
 ('residencia-trabajo',1,'Identificar modalidad','Confirmar autorización inicial, modificación o renovación y el régimen jurídico aplicable.','Solicitante y profesional','Oficina de Extranjería o consulado competente','Depende de la modalidad','Una oferta de empleo por sí sola no acredita que se cumplan los requisitos.'),
 ('residencia-trabajo',2,'Comprobar requisitos','Revisar legitimación, contrato/actividad, empleador, cualificación, situación administrativa y excepciones.','Solicitante y empleador','Ministerio de Inclusión · Migraciones','Comprobar antes de presentar','No utilizar requisitos de otra modalidad.'),
 ('familiares',1,'Determinar régimen familiar','Distinguir familiar de persona española, régimen UE/EEE/Suiza o reagrupación general.','Solicitante y familiar de referencia','Oficina de Extranjería o consulado','Depende del régimen','La nacionalidad del familiar de referencia cambia el procedimiento.'),
 ('familiares',2,'Acreditar vínculo y condiciones','Preparar certificados y, cuando proceda, pruebas de dependencia, convivencia, medios o seguro.','Solicitante','Registro/consulado competente','Comprobar vigencia documental','No todos los familiares tienen el mismo derecho.'),
 ('estudios',1,'Validar programa y centro','Confirmar que la actividad y el centro encajan en la modalidad legal de estancia.','Solicitante y centro','Oficina de Extranjería o consulado','Antes del inicio del programa','No todos los cursos habilitan para esta autorización.'),
 ('estudios',2,'Preparar admisión y medios','Reunir matrícula, medios económicos, seguro y documentación adicional aplicable.','Solicitante','Oficina de Extranjería o consulado','Verificar plazo específico','Los requisitos dependen de la modalidad y duración.'),
 ('renovacion-modificacion',1,'Leer resolución actual','Identificar tipo exacto de autorización, fecha de vigencia y condiciones.','Solicitante','Resolución administrativa','Inmediatamente','No todas las autorizaciones se renuevan del mismo modo.'),
 ('renovacion-modificacion',2,'Calcular ventana de presentación','Aplicar el plazo legal específico y valorar cambios de situación o incidencias.','Solicitante y profesional','Sede/Oficina de Extranjería','No usar un plazo genérico','Si hay notificación o caducidad, revisar el expediente antes de actuar.'),
 ('arraigo-circunstancias',1,'Seleccionar modalidad','Identificar la modalidad concreta y su regulación vigente.','Solicitante y profesional','Oficina de Extranjería','Antes de valorar elegibilidad','No existe un único requisito temporal para todos los arraigos.'),
 ('arraigo-circunstancias',2,'Verificar permanencia y circunstancias','Examinar pruebas de permanencia, antecedentes, trabajo, formación o vínculos según la modalidad.','Solicitante','Oficina de Extranjería','Periodo específico por modalidad','El empadronamiento aislado puede no ser suficiente.'),
 ('nacionalidad-residencia',1,'Calcular plazo legal aplicable','Determinar el periodo exigible según nacionalidad y circunstancias personales.','Solicitante y profesional','Ministerio de Justicia','Residencia legal y continuada','El plazo general no se aplica a todas las personas.'),
 ('nacionalidad-residencia',2,'Comprobar continuidad e integración','Revisar ausencias, antecedentes, pruebas CCSE/DELE o posibles dispensas.','Solicitante','Ministerio de Justicia','Antes de presentar','La nacionalidad no es una autorización de residencia.'),
 ('otros-tramites',1,'Identificar documento o actuación','Distinguir NIE, TIE, certificado de registro UE y autorización de residencia.','Solicitante','Sede electrónica competente','Según trámite','El NIE no concede por sí mismo residencia ni permiso de trabajo.'),
 ('otros-tramites',2,'Verificar formulario y canal','Localizar tasa, formulario, órgano y cita o sede electrónica que corresponda.','Solicitante','Sede electrónica competente','Revisar cualquier plazo abierto','Si existe requerimiento, comprobar primero la fecha límite.')
) as v(slug,ord,title,instructions,responsible,destination,deadline,warning) on p.slug=v.slug
on conflict(procedure_id,step_order) do nothing;

with p as (select id,slug from public.ext_procedures)
insert into public.ext_documents(procedure_id,document_code,document_name,purpose,provided_by,applicability,how_to_obtain,format_validity,legal_basis,risk_if_missing,evidence_notes,official_url,review_status,sort_order)
select p.id,v.code,v.name,v.purpose,v.provided,v.applicability,v.how,v.format,v.basis,v.risk,v.notes,v.url,'pending_review',v.ord
from p join (values
 ('residencia-trabajo','PASSPORT','Pasaporte completo y vigente','Identificación y acreditación de nacionalidad.','Solicitante','Común; confirmar requisitos de vigencia y copias','Autoridad emisora del país','Original/copia según canal; traducción si procede','Pendiente de cita específica','Puede impedir identificación o admisión.','Comprobar páginas y vigencia.','https://www.inclusion.gob.es/web/migraciones',1),
 ('residencia-trabajo','WORK_EVIDENCE','Contrato, oferta o documentación de actividad','Acreditar la base laboral o profesional.','Empleador/solicitante','Según cuenta ajena o propia','Empleador o documentación de actividad','Formato según procedimiento','Pendiente de cita específica','Puede faltar un requisito material.','Validar condiciones, fechas y legitimación.','https://www.inclusion.gob.es/web/migraciones',2),
 ('familiares','IDENTITY','Pasaportes y documento de identidad/residencia del familiar','Identificar a solicitante y familiar de referencia.','Ambas personas','Según régimen','Autoridad emisora','Legalización/traducción si procede','Pendiente de cita específica','No acreditar identidad o situación.','No remitir números al orientador público.','https://www.inclusion.gob.es/web/migraciones',3),
 ('familiares','FAMILY_LINK','Certificado del vínculo familiar','Acreditar matrimonio, nacimiento, pareja u otro vínculo.','Registro civil/solicitante','Según vínculo y régimen','Registro competente','Apostilla/legalización y traducción cuando corresponda','Pendiente de cita específica','No acreditar vínculo.','Comprobar actualidad y validez formal.','https://www.inclusion.gob.es/web/migraciones',4),
 ('estudios','ADMISSION','Admisión o matrícula del centro','Acreditar programa y centro de estudios.','Centro educativo','Según actividad','Centro educativo','Documento verificable y fechas completas','Pendiente de cita específica','No acreditar finalidad de estancia.','Comprobar programa, duración y centro.','https://www.inclusion.gob.es/web/migraciones',5),
 ('estudios','MEANS_INSURANCE','Medios económicos y seguro médico','Acreditar cobertura exigible.','Solicitante/entidad aseguradora','Según modalidad','Banco/aseguradora','Cobertura y cuantía según norma vigente','Pendiente de cita específica','Puede impedir autorización.','No fijar cuantías hasta revisión normativa.','https://www.inclusion.gob.es/web/migraciones',6),
 ('renovacion-modificacion','CURRENT_PERMIT','TIE y resolución de autorización actual','Identificar tipo, vigencia y condiciones.','Solicitante/Administración','Necesario para clasificar la vía','Resolución y tarjeta existentes','Copias legibles','Pendiente de cita específica','Riesgo de tramitar vía incorrecta.','Revisar fecha exacta de caducidad.','https://sede.administracionespublicas.gob.es/',7),
 ('renovacion-modificacion','CONTINUITY','Pruebas de continuidad de requisitos','Acreditar requisitos de renovación o modificación.','Solicitante/empleador/organismo','Según permiso','Vida laboral, nóminas, alta u otros','Documentación actualizada','Pendiente de cita específica','Puede faltar prueba material.','La lista depende de la autorización concreta.','https://www.inclusion.gob.es/web/migraciones',8),
 ('arraigo-circunstancias','PRESENCE','Pruebas documentales de permanencia','Acreditar periodos y continuidad si la modalidad lo exige.','Solicitante/organismos','Según modalidad','Documentos fechados de organismos y terceros','Revisar periodos, interrupciones y validez','Pendiente de cita específica','No acreditar periodo requerido.','El padrón no es necesariamente prueba exclusiva ni suficiente.','https://www.inclusion.gob.es/web/migraciones',9),
 ('arraigo-circunstancias','MODALITY_EVIDENCE','Contrato, formación, vínculo u otra prueba específica','Acreditar la circunstancia de la modalidad elegida.','Solicitante/terceros','Según modalidad','Empleador, centro, registro u organismo','Según el documento exigido','Pendiente de cita específica','No acreditar el requisito central.','No mostrar como exigencia universal.','https://www.inclusion.gob.es/web/migraciones',10),
 ('nacionalidad-residencia','RESIDENCE_HISTORY','Historial de residencia y ausencias','Comprobar residencia legal y continuidad.','Solicitante/Administración','Necesario para valorar plazo','TIE, resoluciones y datos oficiales','Historial completo y coherente','Pendiente de cita específica','Cómputo de plazo incorrecto.','Comprobar supuestos de plazo reducido.','https://www.mjusticia.gob.es/',11),
 ('nacionalidad-residencia','ORIGIN_CERTIFICATES','Certificados de nacimiento y antecedentes','Aportar documentación de origen exigible.','Autoridades del país de origen','Según situación personal','Autoridades competentes','Vigencia, apostilla/legalización y traducción según proceda','Pendiente de cita específica','Falta de documentos o defecto formal.','No pedir certificados innecesarios.','https://www.mjusticia.gob.es/',12),
 ('otros-tramites','IDENTITY','Documento de identidad o pasaporte','Identificación del solicitante.','Solicitante','Según trámite','Autoridad emisora','Formato según procedimiento','Pendiente de cita específica','No acreditar identidad.','Distinguir NIE y TIE.','https://sede.administracionespublicas.gob.es/',13),
 ('otros-tramites','NOTICE','Notificación o requerimiento recibido','Conocer acto, motivo y plazo de respuesta.','Administración/solicitante','Si existe notificación','Sede electrónica o comunicación recibida','Documento íntegro con fecha de notificación','Pendiente de cita específica','Pérdida de plazo o respuesta incompleta.','Tratar con prioridad y revisar cómputo.','https://sede.administracionespublicas.gob.es/',14),
) as v(slug,code,name,purpose,provided,applicability,how,format,basis,risk,notes,url,ord) on p.slug=v.slug
on conflict(procedure_id,document_code) do nothing;

-- Deliberately pending: each procedure needs exact, current, article-level citations and manual legal approval.
with p as (select id,slug from public.ext_procedures)
insert into public.ext_citations(procedure_id,source_id,article_ref,exact_quote,legal_effect,source_url,legal_review_status,hash_current,quote_current)
select p.id,v.source_id,v.article_ref,null,v.effect,v.url,'pending_review',false,false
from p join (values
 ('residencia-trabajo','boe-reglamento','Reglamento de Extranjería · artículos aplicables a la modalidad concreta','Cita pendiente de identificar y contrastar artículo, redacción y vigencia.','https://www.boe.es/buscar/act.php?id=BOE-A-2024-24099'),
 ('familiares','boe-reglamento','Régimen familiar aplicable · artículo pendiente de identificación','Cita pendiente de distinguir régimen de familiar de español, régimen UE y reagrupación general.','https://www.boe.es/buscar/act.php?id=BOE-A-2024-24099'),
 ('estudios','boe-reglamento','Estancia por estudios · artículo pendiente de identificación','Cita pendiente de validar actividad, centro, plazo y requisitos actuales.','https://www.boe.es/buscar/act.php?id=BOE-A-2024-24099'),
 ('renovacion-modificacion','boe-reglamento','Renovación/modificación · artículo pendiente de identificación','Cita pendiente de determinar según autorización de origen.','https://www.boe.es/buscar/act.php?id=BOE-A-2024-24099'),
 ('arraigo-circunstancias','boe-reglamento','Circunstancias excepcionales · artículo pendiente de identificación','Cita pendiente de separar cada modalidad y sus requisitos específicos.','https://www.boe.es/buscar/act.php?id=BOE-A-2024-24099'),
 ('nacionalidad-residencia','justicia-nacionalidad','Código Civil y normativa de nacionalidad · artículos pendientes','Cita pendiente de validar plazo, continuidad, integración y documentos.','https://www.mjusticia.gob.es/'),
 ('otros-tramites','sede-extranjeria','Trámite administrativo concreto · norma pendiente de identificación','Cita pendiente de identificar formulario, tasa, órgano y fundamento de cada trámite.','https://sede.administracionespublicas.gob.es/')
) as v(slug,source_id,article_ref,effect,url) on p.slug=v.slug
where not exists(select 1 from public.ext_citations c where c.procedure_id=p.id and c.article_ref=v.article_ref);

commit;
