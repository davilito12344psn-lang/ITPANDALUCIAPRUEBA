import { createClient } from "npm:@supabase/supabase-js@2.120.0";

const SITE_ORIGIN = "https://davilito12344psn-lang.github.io";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const PUBLIC_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? "";
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

function reply(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": SITE_ORIGIN,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type",
    "Access-Control-Max-Age": "600",
    "Vary": "Origin",
    "Cache-Control": "no-store, max-age=0",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
  }});
}
function madridDate(value: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(value);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  return `${get("year")}-${get("month")}-${get("day")}`;
}
function validPage(value: unknown) {
  const page = Number(value);
  return Number.isInteger(page) ? Math.max(1, Math.min(10000, page)) : 1;
}
function planFor(assignment: any, subscription: any, business: any, rankKey: string) {
  if (rankKey === "propietario" || rankKey === "administrador") return "Acceso administrativo · Completo";
  const record = assignment || subscription || business;
  if (!record) return "Gratuito · Sin plan";
  const plan = record.plan_code || "free";
  let status = record.status || (business ? "active" : "free");
  if (record.ends_at && new Date(record.ends_at).getTime() <= Date.now()) status = "expired";
  else if (record.starts_at && new Date(record.starts_at).getTime() > Date.now() && status === "active") status = "pending";
  const labels: Record<string,string> = {free:"Gratuito",particular:"Particular",premium:"Premium",autonomo:"Autónomo",profesional:"Profesional",gestoria:"Gestoría"};
  const states: Record<string,string> = {active:"Activo",pending:"Pendiente",suspended:"Suspendido",cancelled:"Cancelado",expired:"Caducado",free:"Sin plan"};
  return (labels[plan] || "Gratuito") + " · " + (states[status] || "Sin plan");
}
Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (origin && origin !== SITE_ORIGIN) return reply({ error: "Origen no permitido." }, 403);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: {
    "Access-Control-Allow-Origin": SITE_ORIGIN,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type",
    "Vary": "Origin",
  }});
  if (req.method !== "POST") return reply({ error: "Método no permitido." }, 405);
  if (!SUPABASE_URL || !PUBLIC_KEY || !SERVICE_KEY) return reply({ error: "Servicio no configurado." }, 503);
  const authorization = req.headers.get("authorization") ?? "";
  if (!authorization.startsWith("Bearer ")) return reply({ error: "Sesión requerida." }, 401);
  const jwt = authorization.slice(7);
  const caller = createClient(SUPABASE_URL, PUBLIC_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { Authorization: authorization } },
  });
  const { data: authData, error: authError } = await caller.auth.getUser(jwt);
  const actor = authData?.user;
  if (authError || !actor) return reply({ error: "Sesión no válida." }, 401);
  const { data: assurance, error: assuranceError } = await caller.auth.mfa.getAuthenticatorAssuranceLevel(jwt);
  if (assuranceError || assurance?.currentLevel !== "aal2") return reply({ error: "Se requiere MFA (AAL2)." }, 403);

  const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const [{ data: owner, error: ownerError }, { data: suspension, error: suspensionError }] = await Promise.all([
    admin.from("owner_registry").select("user_id").eq("user_id", actor.id).maybeSingle(),
    admin.from("admin_user_suspensions").select("suspension_type,ends_at").eq("user_id", actor.id).is("lifted_at", null),
  ]);
  if (ownerError || suspensionError) return reply({ error: "No se pudo verificar la titularidad." }, 503);
  if (!owner) return reply({ error: "Solo el CREADOR puede consultar este panel." }, 403);
  const isSuspended = (suspension ?? []).some((s) => s.suspension_type === "permanent" || (s.ends_at && new Date(s.ends_at).getTime() > Date.now()));
  if (isSuspended) return reply({ error: "La cuenta creadora está suspendida." }, 403);

  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 4000) return reply({ error: "Solicitud demasiado grande." }, 413);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return reply({ error: "Solicitud no válida." }, 400);
    body = parsed as Record<string, unknown>;
  } catch { return reply({ error: "Solicitud no válida." }, 400); }
  const action = body.action;
  if (action === "security_incidents") {
    const limit = Math.max(1, Math.min(100, Number(body.limit) || 50));
    const { data: incidents, error } = await admin.rpc("list_security_incidents", { p_limit: limit });
    if (error) return reply({ error: "No se pudo consultar el registro de incidentes." }, 500);
    return reply({ success: true, incidents: incidents ?? [], count: incidents?.length ?? 0 });
  }
  if (action === "role_audit") {
    const limit = Math.max(1, Math.min(100, Number(body.limit) || 50));
    const { data: events, error } = await admin.rpc("owner_list_role_change_audit", {
      p_actor_user_id: actor.id,
      p_limit: limit,
    });
    if (error) return reply({ error: "No se pudo consultar el historial de cambios de roles." }, 500);
    return reply({ success: true, events: events ?? [], count: events?.length ?? 0 });
  }
  if (action === "official_tax_events") {
    const limit = Math.max(1, Math.min(100, Number(body.limit) || 50));
    const { data: events, error } = await admin.rpc("list_official_tax_page_events", { p_limit: limit });
    if (error) return reply({ error: "No se pudieron consultar las novedades oficiales pendientes de revisión." }, 500);
    return reply({ success: true, events: events ?? [], count: events?.length ?? 0 });
  }
  if (action === "business_overview") {
    const [
      { count: totalRequests, error: requestsError },
      { count: pendingRequests, error: pendingError },
      { count: activeSubscriptions, error: subscriptionsError },
      { count: openCases, error: casesError },
      { count: totalCases, error: totalCasesError },
      { count: unreadMessages, error: messagesError },
      { count: activeServices, error: servicesError },
      { data: recentRequests, error: recentRequestsError },
      { data: recentCases, error: recentCasesError },
      { data: services, error: servicesListError },
    ] = await Promise.all([
      admin.from("plan_requests").select("id", { count: "exact", head: true }),
      admin.from("plan_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
      admin.from("user_subscriptions").select("id", { count: "exact", head: true }).eq("status", "active"),
      admin.from("expedientes").select("id", { count: "exact", head: true }).is("deleted_at", null).not("estado", "in", '("cerrado","finalizado","archivado")'),
      admin.from("expedientes").select("id", { count: "exact", head: true }).is("deleted_at", null),
      admin.from("expediente_mensajes").select("id", { count: "exact", head: true }).is("leido_en", null),
      admin.from("service_catalog").select("service_key", { count: "exact", head: true }).eq("is_active", true),
      admin.from("plan_requests").select("id,full_name,plan,billing_period,amount_eur,status,created_at").order("created_at", { ascending: false }).limit(10),
      admin.from("expedientes").select("id,codigo,titulo,area,estado,fecha_apertura,fecha_actualizacion").is("deleted_at", null).order("fecha_actualizacion", { ascending: false }).limit(12),
      admin.from("service_catalog").select("service_key,service_name,area,description,access_class,is_active,updated_at").order("area", { ascending: true }).order("service_name", { ascending: true }).limit(200),
    ]);
    if (requestsError || pendingError || subscriptionsError || casesError || totalCasesError || messagesError || servicesError || recentRequestsError || recentCasesError || servicesListError) {
      return reply({ error: "No se pudo cargar el resumen empresarial." }, 500);
    }
    return reply({
      success: true,
      metrics: {
        total_requests: totalRequests ?? 0,
        pending_requests: pendingRequests ?? 0,
        active_subscriptions: activeSubscriptions ?? 0,
        open_cases: openCases ?? 0,
        total_cases: totalCases ?? 0,
        unread_case_messages: unreadMessages ?? 0,
        active_services: activeServices ?? 0,
      },
      recent_requests: recentRequests ?? [],
      recent_cases: recentCases ?? [],
      services: services ?? [],
      finance_note: "No existe todavía un libro de transacciones confirmadas conectado al panel. Las solicitudes y sus importes son peticiones comerciales, no ingresos cobrados.",
    });
  }
  if (action === "monitoring") {
    const [
      { data: legalRuns, error: legalError },
      { data: extensionRuns, error: extensionError },
      { data: taxEvents, error: taxEventsError },
      { data: incidents, error: incidentsError },
    ] = await Promise.all([
      admin.from("legal_normative_monitor_runs").select("started_at,finished_at,status,sources_checked,sources_changed,errors").order("started_at", { ascending: false }).limit(5),
      admin.from("ext_monitor_runs").select("started_at,finished_at,status,sources_checked,sources_changed,errors").order("started_at", { ascending: false }).limit(5),
      admin.rpc("list_official_tax_page_events", { p_limit: 20 }),
      admin.rpc("list_security_incidents", { p_limit: 20 }),
    ]);
    if (legalError || extensionError || taxEventsError || incidentsError) return reply({ error: "No se pudo consultar la supervisión técnica." }, 500);
    return reply({ success: true, legal_runs: legalRuns ?? [], extension_runs: extensionRuns ?? [], tax_events: taxEvents ?? [], incidents: incidents ?? [] });
  }
  if (action === "website_changes") {
    const limit = Math.max(1, Math.min(50, Number(body.limit) || 30));
    const [{ data: activity, error: activityError }, githubResponse] = await Promise.all([
      admin.from("site_activity_events").select("id,event_type,page_path,action_label,target_path,created_at").order("created_at", { ascending: false }).limit(100),
      fetch("https://api.github.com/repos/davilito12344psn-lang/ITPANDALUCIAPRUEBA/commits?per_page=" + limit, {
        headers: { "Accept": "application/vnd.github+json", "User-Agent": "ITPRF-Owner-Dashboard" },
      }).catch(() => null),
    ]);
    if (activityError) return reply({ error: "No se pudo consultar la actividad de la web." }, 500);
    let commits: any[] = [];
    let github_warning: string | null = null;
    if (githubResponse?.ok) {
      const rows = await githubResponse.json().catch(() => []);
      commits = Array.isArray(rows) ? rows.map((row: any) => ({
        sha: String(row.sha ?? "").slice(0, 7),
        message: String(row.commit?.message ?? "").split("\n")[0].slice(0, 240),
        author: row.commit?.author?.name ?? row.author?.login ?? "Colaborador",
        date: row.commit?.author?.date ?? row.commit?.committer?.date ?? null,
        url: row.html_url ?? null,
      })) : [];
    } else {
      github_warning = "GitHub no ha facilitado ahora el historial de publicaciones. Puedes volver a actualizarlo más tarde.";
    }
    return reply({
      success: true,
      commits,
      activity: (activity ?? []).map((row: any) => ({
        event_type: row.event_type,
        page_path: row.page_path,
        action_label: row.action_label,
        target_path: row.target_path,
        created_at: row.created_at,
      })),
      github_warning,
    });
  }
  if (action === "overview") {
    const [{ count: totalUsers, error: countError }, { data: visits, error: visitError }] = await Promise.all([
      admin.from("perfiles").select("id", { count: "exact", head: true }),
      admin.rpc("get_site_visitor_counts", { p_since: new Date(Date.now() - 31 * 86400000).toISOString().slice(0, 10) }),
    ]);
    if (countError || visitError) return reply({ error: "No se pudieron cargar las estadísticas." }, 500);
    const profileRows: any[] = [];
    for (let offset = 0; offset < 10000; offset += 1000) {
      const { data: batch, error: batchError } = await admin.from("perfiles").select("id,nivel,rango,es_admin").range(offset, offset + 999);
      if (batchError) return reply({ error: "No se pudo calcular la distribución de usuarios." }, 500);
      profileRows.push(...(batch ?? []));
      if ((batch ?? []).length < 1000) break;
    }
    const counts = { propietario: 0, administrador: 0, profesional: 0, premium: 0, cliente: 0, usuario: 0 };
    const owners = await admin.from("owner_registry").select("user_id");
    if (owners.error) return reply({ error: "No se pudo consultar la titularidad." }, 500);
    const ownerIds = new Set((owners.data ?? []).map((x) => x.user_id));
    for (const p of profileRows ?? []) {
      if (ownerIds.has(p.id)) counts.propietario++;
      else if (p.es_admin === true) counts.administrador++;
      else if (p.rango === "profesional") counts.profesional++;
      else if (p.rango === "premium" || p.nivel === "premium") counts.premium++;
      else if (p.rango === "cliente" || p.nivel === "cliente") counts.cliente++;
      else counts.usuario++;
    }
    const daily = new Map<string, number>();
    for (const row of visits ?? []) daily.set(row.visit_date, Number(row.visitors) || 0);
    const visitorSince = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
    const visitorHashes = new Set<string>();
    const visitorHashes30d = new Set<string>();
    const todayKey = madridDate(new Date());
    const todayHashes = new Set<string>();
    let visitSessions30d = 0;
    for (let offset = 0; offset < 100000; offset += 1000) {
      const { data: visitorBatch, error: visitorError } = await admin.from("site_visitor_sessions")
        .select("visitor_hash,visit_date").order("id", { ascending: true }).range(offset, offset + 999);
      if (visitorError) return reply({ error: "No se pudieron calcular las visitas de la web." }, 500);
      for (const row of visitorBatch ?? []) {
        const hash = String(row.visitor_hash ?? "");
        if (hash) visitorHashes.add(hash);
        if (row.visit_date >= visitorSince) {
          visitSessions30d++;
          if (hash) visitorHashes30d.add(hash);
        }
        if (row.visit_date === todayKey && hash) todayHashes.add(hash);
      }
      if ((visitorBatch ?? []).length < 1000) break;
    }
    const series = Array.from({ length: 30 }, (_, index) => {
      const d = new Date(Date.now() - (29 - index) * 86400000);
      const key = madridDate(d);
      return { date: key, visitors: daily.get(key) ?? 0 };
    });
    return reply({
      success: true,
      total_users: totalUsers ?? 0,
      rank_counts: counts,
      visitors_today: todayHashes.size,
      unique_visitors_total: visitorHashes.size,
      unique_visitors_30d: visitorHashes30d.size,
      visit_sessions_30d: visitSessions30d,
      visitor_series: series,
    });
  }
  if (action === "users") {
    const page = validPage(body.page);
    const perPage = Math.max(1, Math.min(100, Number(body.perPage) || 50));
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage });
    if (error) return reply({ error: "No se pudo consultar la lista de usuarios." }, 500);
    const authUsers = data.users ?? [];
    const ids = authUsers.map((u) => u.id);
    const [{ data: profiles, error: profilesError }, { data: owners, error: ownersError }, { data: subscriptions, error: subscriptionsError }, { data: ownedBusinesses, error: ownedBusinessesError }, { data: memberships, error: membershipsError }, { data: assignments, error: assignmentsError }] = await Promise.all([
      ids.length ? admin.from("perfiles").select("id,email,nivel,rango,es_admin,creado_en").in("id", ids) : Promise.resolve({ data: [], error: null }),
      ids.length ? admin.from("owner_registry").select("user_id").in("user_id", ids) : Promise.resolve({ data: [], error: null }),
      ids.length ? admin.from("user_subscriptions").select("user_id,plan_code,status,billing_period,starts_at,ends_at,created_at,updated_at").in("user_id", ids) : Promise.resolve({ data: [], error: null }),
      ids.length ? admin.from("business_accounts").select("id,owner_user_id,plan_code,account_type,legal_name").in("owner_user_id", ids).eq("status", "active") : Promise.resolve({ data: [], error: null }),
      ids.length ? admin.from("business_members").select("user_id,business_id,status").in("user_id", ids).eq("status", "active") : Promise.resolve({ data: [], error: null }),
      ids.length ? admin.rpc("owner_get_plan_assignments", { p_user_ids: ids }) : Promise.resolve({ data: [], error: null }),
    ]);
    if (profilesError || ownersError || subscriptionsError || ownedBusinessesError || membershipsError || assignmentsError) return reply({ error: "No se pudieron cargar los perfiles y planes." }, 500);
    const memberBusinessIds = [...new Set((memberships ?? []).map((m) => m.business_id))];
    const { data: memberBusinesses, error: memberBusinessesError } = memberBusinessIds.length
      ? await admin.from("business_accounts").select("id,plan_code,account_type,legal_name").in("id", memberBusinessIds).eq("status", "active")
      : { data: [], error: null };
    if (memberBusinessesError) return reply({ error: "No se pudieron cargar las cuentas de gestoría." }, 500);
    const pMap = new Map((profiles ?? []).map((p) => [p.id, p]));
    const ownerSet = new Set((owners ?? []).map((o) => o.user_id));
    const subscriptionMap = new Map((subscriptions ?? []).sort((a, b) => new Date(b.updated_at || b.created_at).getTime() - new Date(a.updated_at || a.created_at).getTime()).map((s) => [s.user_id, s]));
    const planAssignmentMap = new Map((assignments ?? []).map((a: any) => [a.user_id, a]));
    const businessMap = new Map((ownedBusinesses ?? []).map((b) => [b.owner_user_id, b]));
    const memberBusinessMap = new Map((memberships ?? []).map((m) => [m.user_id, memberBusinesses?.find((b) => b.id === m.business_id)]).filter((entry) => entry[1]));
    return reply({ success: true, users: authUsers.map((u) => {
      const p = pMap.get(u.id);
      const isOwner = ownerSet.has(u.id);
      const business = businessMap.get(u.id) ?? memberBusinessMap.get(u.id);
      const subscription = subscriptionMap.get(u.id);
      const rankKey = isOwner ? "propietario" : p?.es_admin === true ? "administrador" : p?.rango === "profesional" ? "profesional" : business ? "gestoria" : p?.rango === "cliente" ? "usuario" : p?.rango || (p?.nivel === "premium" ? "premium" : "usuario");
      const rank = ({ propietario:"Propietario", administrador:"Administrador", profesional:"Profesional", gestoria:"Gestoría", premium:"Premium", usuario:"Usuario", registrado:"Registrado" } as Record<string,string>)[rankKey] ?? "Usuario";
      const plan = planFor(planAssignmentMap.get(u.id), subscription, business, rankKey);
      return {
        id: u.id,
        email: u.email ?? p?.email ?? "Correo no disponible",
        created_at: u.created_at ?? p?.creado_en ?? null,
        last_sign_in_at: u.last_sign_in_at ?? null,
        rank, rank_key: rankKey, plan,
        billing_period: subscription?.billing_period ?? null,
        subscription_ends_at: subscription?.ends_at ?? null,
        business_name: business?.legal_name ?? null,
      };
    }), next_page: authUsers.length === perPage ? page + 1 : null });
  }
  return reply({ error: "Operación no reconocida." }, 400);
});