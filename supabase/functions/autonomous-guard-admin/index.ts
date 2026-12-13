import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { normalizeIncidentRows } from "./incident-normalization.ts";
import { PDFDocument, StandardFonts, rgb } from "npm:pdf-lib@1.17.1";

const SITE_ORIGIN = "https://davilito12344psn-lang.github.io";
const URL = Deno.env.get("SUPABASE_URL") ?? "";
const PUBLIC_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? "";
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const BUCKET = "autonomous-guard-reports";

function response(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: {
    "Content-Type":"application/json; charset=utf-8",
    "Access-Control-Allow-Origin":SITE_ORIGIN,
    "Access-Control-Allow-Methods":"POST, OPTIONS",
    "Access-Control-Allow-Headers":"authorization, apikey, content-type",
    "Cache-Control":"no-store, max-age=0",
    "X-Content-Type-Options":"nosniff",
    "Vary":"Origin"
  }});
}
function clean(value: unknown, max = 3000) {
  return String(value ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g," ").slice(0,max);
}
function wrap(value: string, width = 92) {
  const words = value.split(/\s+/); const lines: string[] = []; let line = "";
  for (const word of words) {
    if (!word) continue;
    if ((line + " " + word).trim().length > width && line) { lines.push(line); line = word; }
    else line = (line ? line + " " : "") + word;
  }
  if (line) lines.push(line);
  return lines.length ? lines : [""];
}
async function buildPdf(incident: Record<string, any>) {
  const pdf = await PDFDocument.create();
  pdf.setTitle("Informe AUTONOMOUS GUARD - " + clean(incident.title,180));
  pdf.setAuthor("ITPRF ANDALUCÍA · AUTONOMOUS GUARD");
  pdf.setSubject("Incidencia y corrección documentada");
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  let page = pdf.addPage([595.28,841.89]);
  const margin = 48; let y = 790;
  const draw = (value: string, size=10, isBold=false, color=rgb(0.16,0.18,0.20)) => {
    const lines = wrap(value, Math.max(30, Math.floor(500/(size*0.52))));
    for (const line of lines) {
      if (y < 55) { page = pdf.addPage([595.28,841.89]); y = 790; }
      page.drawText(line,{x:margin,y,size,font:isBold?bold:font,color});
      y -= size + 5;
    }
  };
  draw("ITPRF ANDALUCÍA",19,true,rgb(0.35,0.28,0.16)); y -= 4;
  draw("AUTONOMOUS GUARD · INFORME DE INCIDENCIA Y REPARACIÓN",10,true); y -= 14;
  draw("Identificador: " + clean(incident.id,80),9);
  draw("Fecha de detección: " + clean(incident.detected_at,80),9);
  draw("Estado: " + clean(incident.status,40) + " · Gravedad: " + clean(incident.severity,30),9);
  draw("Categoría: " + clean(incident.category,40) + " · Servicio: " + clean(incident.affected_service,180),9); y -= 10;
  const section=(title:string,value:unknown)=>{ y-=5; draw(title,12,true,rgb(0.35,0.28,0.16)); draw(clean(value,4500),10); };
  section("1. ERROR DETECTADO",incident.title);
  section("2. DESCRIPCIÓN Y CONTEXTO",incident.summary);
  section("3. CAUSA IDENTIFICADA",incident.cause || "No documentada; pendiente de diagnóstico.");
  section("4. CORRECCIÓN REALIZADA O PROPUESTA",incident.correction || "No consta una corrección aplicada. No interpretar este informe como reparación completada.");
  section("5. EVIDENCIAS Y PRUEBAS",JSON.stringify(incident.evidence ?? {},null,2));
  section("6. FUENTE / REFERENCIA",incident.source_url || "No facilitada.");
  y-=8; draw("Estado documental: este PDF refleja exclusivamente los datos registrados en el sistema en la fecha de generación. La detección, propuesta, prueba y publicación son estados distintos.",8,false,rgb(0.35,0.35,0.35));
  return await pdf.save();
}
async function sha256(bytes: Uint8Array) {
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  const digest = await crypto.subtle.digest("SHA-256",buffer);
  return [...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,"0")).join("");
}
function redactLogExcerpt(value: string) {
  return value
    .replace(/(gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,})/g,"[REDACTED_TOKEN]")
    .replace(/(Bearer\\s+)[A-Za-z0-9._~+\\/-]{12,}/gi,"$1[REDACTED]")
    .replace(/([?&](?:token|key|secret|code|access_token)=)[^&\\s]+/gi,"$1[REDACTED]")
    .replace(/[\\w.+-]+@[\\w.-]+\\.[A-Za-z]{2,}/g,"[REDACTED_EMAIL]")
    .slice(-1800);
}
async function diagnoseGithubRun(runId: number) {
  try {
    const headers = {"Accept":"application/vnd.github+json","User-Agent":"ITPRF-AUTONOMOUS-GUARD"};
    const jobsResponse = await fetch("https://api.github.com/repos/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/"+runId+"/jobs?per_page=50",{headers});
    if (!jobsResponse.ok) return {available:false,reason:"No se pudieron consultar los trabajos del workflow."};
    const jobsData = await jobsResponse.json();
    const failedJobs = (jobsData.jobs ?? []).filter((job:any)=>job.conclusion==="failure").slice(0,2);
    const diagnostics:any[] = [];
    for (const job of failedJobs) {
      let excerpt = "";
      try {
        const logResponse = await fetch("https://api.github.com/repos/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/jobs/"+job.id+"/logs",{headers});
        if (logResponse.ok) {
          const raw = await logResponse.text();
          const lines = raw.split(/\\r?\\n/).filter((line:string)=>/error|failed|failure|exception|assert|denied|timeout|not found/i.test(line));
          excerpt = redactLogExcerpt(lines.slice(-12).join("\\n"));
        }
      } catch { /* Logs are optional; retain job/step metadata. */ }
      diagnostics.push({
        job:clean(job.name,180),
        failed_steps:(job.steps ?? []).filter((step:any)=>step.conclusion==="failure").map((step:any)=>clean(step.name,160)).slice(0,8),
        log_excerpt:excerpt
      });
    }
    return {available:true,failed_jobs:diagnostics};
  } catch {
    return {available:false,reason:"El análisis automático de registros no está disponible en esta ejecución."};
  }
}
async function ensurePdf(admin: any, incident: Record<string, any>, includeSignedUrl = true) {
  const { data: existing } = await admin.from("autonomous_guard_reports").select("id,storage_path,file_name,generated_at,metadata").eq("incident_id",incident.id).maybeSingle();
  // Regenerate only when the incident changes; this also refreshes legacy PDFs once.
  if (existing?.metadata?.incident_updated_at === incident.updated_at) {
    if (!includeSignedUrl) return existing;
    const { data: signed } = await admin.storage.from(BUCKET).createSignedUrl(existing.storage_path, 300);
    return {...existing,signed_url:signed?.signedUrl ?? null};
  }
  const bytes = await buildPdf(incident);
  const hash = await sha256(bytes);
  const fileName = "ITPRF-AUTONOMOUS-GUARD-" + String(incident.id).slice(0,8) + ".pdf";
  const path = existing?.storage_path ?? (new Date(incident.detected_at || Date.now()).toISOString().slice(0,10) + "/" + incident.id + ".pdf");
  const { error: uploadError } = await admin.storage.from(BUCKET).upload(path,bytes,{contentType:"application/pdf",upsert:true});
  if (uploadError) throw uploadError;
  const reportPayload = {
    storage_path:path,file_name:fileName,sha256:hash,generated_at:new Date().toISOString(),
    metadata:{incident_status:incident.status,category:incident.category,severity:incident.severity,incident_updated_at:incident.updated_at}
  };
  const reportQuery = existing
    ? admin.from("autonomous_guard_reports").update(reportPayload).eq("id",existing.id)
    : admin.from("autonomous_guard_reports").insert({...reportPayload,incident_id:incident.id});
  const { data: report, error: reportError } = await reportQuery.select("id,storage_path,file_name,generated_at,metadata").single();
  if (reportError) throw reportError;
  if (!includeSignedUrl) return report;
  const { data: signed } = await admin.storage.from(BUCKET).createSignedUrl(path,300);
  return {...report,signed_url:signed?.signedUrl ?? null};
}
Deno.serve(async (req:Request)=>{
  const origin=req.headers.get("origin");
  if(origin && origin!==SITE_ORIGIN) return response({error:"Origen no permitido."},403);
  if(req.method==="OPTIONS") return new Response(null,{status:204,headers:{
    "Access-Control-Allow-Origin":SITE_ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS",
    "Access-Control-Allow-Headers":"authorization, apikey, content-type","Vary":"Origin"
  }});
  if(req.method!=="POST") return response({error:"Método no permitido."},405);
  if(!URL||!PUBLIC_KEY||!SERVICE_KEY) return response({error:"Servicio no configurado."},503);
  const auth=req.headers.get("authorization")??"";
  const cronToken=req.headers.get("x-autonomous-guard-token")??"";
  const isCron=Boolean(cronToken);
  if(!isCron && !auth.startsWith("Bearer ")) return response({error:"Sesión requerida."},401);
  const admin=createClient(URL,SERVICE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
  let actorId:string|null=null;
  if(isCron) {
    const {data:authorized,error:tokenError}=await admin.rpc("verify_autonomous_guard_cron_token",{p_token:cronToken});
    if(tokenError||authorized!==true) return response({error:"Token de automatización no válido."},403);
  } else {
    const caller=createClient(URL,PUBLIC_KEY,{auth:{persistSession:false,autoRefreshToken:false},global:{headers:{Authorization:auth}}});
    const {data:authData,error:authError}=await caller.auth.getUser(auth.slice(7));
    if(authError||!authData.user) return response({error:"Sesión no válida."},401);
    actorId=authData.user.id;
    const {data:aal,error:aalError}=await caller.auth.mfa.getAuthenticatorAssuranceLevel(auth.slice(7));
    if(aalError||aal?.currentLevel!=="aal2") return response({error:"Se requiere MFA (AAL2)."},403);
    const {data:owner,error:ownerError}=await admin.from("owner_registry").select("user_id").eq("user_id",actorId).maybeSingle();
    if(ownerError||!owner) return response({error:"Acceso exclusivo del creador."},403);
    const {data:suspensions,error:suspensionError}=await admin.from("admin_user_suspensions").select("suspension_type,ends_at").eq("user_id",actorId).is("lifted_at",null);
    if(suspensionError) return response({error:"No se pudo verificar el estado de la cuenta."},503);
    if((suspensions??[]).some((s:any)=>s.suspension_type==="permanent"||(s.ends_at&&new Date(s.ends_at).getTime()>Date.now()))) return response({error:"La cuenta creadora está suspendida."},403);
  }
  let body:any={};
  try { const raw=await req.text(); if(raw.length>2000) return response({error:"Solicitud demasiado grande."},413); body=raw?JSON.parse(raw):{}; } catch { return response({error:"JSON no válido."},400); }
  try {
    // Importa los avisos ya existentes al libro unificado; no cambia ninguna regla fiscal.
    if(body.action==="sync"||body.action==="generate_pending") {
      const [{data:security,error:securityError},{data:tax,error:taxError}] = await Promise.all([
        admin.rpc("list_security_incidents",{p_limit:75}),
        admin.rpc("list_official_tax_page_events",{p_limit:75})
      ]);
      if(securityError||taxError) throw new Error("No se pudieron sincronizar las fuentes de incidencias.");
      const rows:any[]=[];
      for(const x of security??[]) rows.push({
        source_ref:"security:"+x.id,category:"security",severity:x.severity==="critical"?"critical":x.severity==="high"?"high":"medium",
        status:"detected",title:clean(x.event_type,220)+" · "+clean(x.source,60),
        summary:clean(JSON.stringify(x.details??{}),4500),cause:"Incidencia de seguridad registrada por el sistema de supervisión.",correction:"Pendiente de análisis y validación; no se ha aplicado ninguna modificación automática.",affected_service:clean(x.source,200),
        evidence:{origin:"security_incident_events",source_id:x.id,user_id:x.user_id,created_at:x.created_at},detected_at:x.created_at
      });
      for(const x of tax??[]) rows.push({
        source_ref:"official-tax:"+x.id,category:"legislative",severity:"medium",status:"needs_review",
        title:clean(x.title,220),summary:clean(x.summary+" "+x.excerpt,4500),
        cause:"Cambio de contenido detectado en una fuente oficial; requiere revisión de la disposición y su vigencia.",correction:"Pendiente de revisión jurídica. No se han modificado tipos, bonificaciones ni fórmulas automáticamente.",
        affected_service:clean(x.page_key,200),source_url:clean(x.page_url,2048),
        evidence:{origin:"official_tax_page_events",source_id:x.id,review_status:x.review_status,detected_at:x.detected_at},
        detected_at:x.detected_at
      });
      // Import recent failed GitHub Actions checks (calculator, model and security regression suites).
      // A failed CI run is a detected incident, never proof that a tax calculation is wrong.
      try {
        const ghResponse=await fetch("https://api.github.com/repos/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs?branch=main&per_page=100",{
          headers:{"Accept":"application/vnd.github+json","User-Agent":"ITPRF-AUTONOMOUS-GUARD"}
        });
        if(ghResponse.ok) {
          const ghData=await ghResponse.json();
          const cutoff=Date.now()-14*24*60*60*1000;
          for(const run of (ghData.workflow_runs??[])) {
            if(run.status!=="completed"||run.conclusion!=="failure"||!run.created_at||new Date(run.created_at).getTime()<cutoff) continue;
            const workflow=clean(run.name,180);
            const calculatorLike=/itp|irpf|modelo|housing|tax|calculadora|sociedades|isd|regression/i.test(workflow);
            const securityLike=/security|codeql|secret/i.test(workflow);
            const diagnostic = await diagnoseGithubRun(Number(run.id));
            const diagnosticText = (diagnostic.failed_jobs ?? []).map((job:any)=>
              job.job + (job.failed_steps?.length ? " · pasos fallidos: "+job.failed_steps.join(", ") : "") +
              (job.log_excerpt ? " · evidencia: "+job.log_excerpt : "")
            ).join(" | ");
            rows.push({
              source_ref:"github-actions:"+String(run.id),
              category:securityLike?"security":calculatorLike?"calculator":"quality",
              severity:securityLike?"high":"medium",
              status:"needs_review",
              title:"Prueba automática fallida: "+workflow+" · ejecución "+String(run.run_number??run.id),
              summary:"GitHub Actions ha marcado esta ejecución como fallida. "+(diagnosticText ? "Diagnóstico técnico inicial: "+diagnosticText : "No se pudo extraer un fragmento de registro; requiere revisión manual.")+" Esto no demuestra por sí solo que el cálculo fiscal sea incorrecto. Evento: "+clean(run.event,80)+". Rama: "+clean(run.head_branch,120)+".",
              cause:diagnosticText ? "Fallo localizado en "+diagnostic.failed_jobs.map((job:any)=>job.job).join(", ")+". Evidencia técnica: "+diagnosticText : "La suite terminó con resultado failure; no se pudo recuperar evidencia de los pasos fallidos.",
              correction:"Actuación propuesta: reproducir el paso fallido, corregir únicamente el defecto técnico demostrado y repetir la suite. No se ha modificado automáticamente código ni normativa fiscal.",
              affected_service:workflow,
              source_url:clean(run.html_url,2048),
              evidence:{origin:"github_actions",run_id:run.id,run_number:run.run_number,workflow_id:run.workflow_id,head_sha:run.head_sha,head_branch:run.head_branch,event:run.event,conclusion:run.conclusion,created_at:run.created_at,diagnostic},
              detected_at:run.created_at
            });
          }
        }
      } catch(ghError) {
        console.error("AUTONOMOUS GUARD GitHub Actions sync warning",ghError);
      }
      if(rows.length) {
        const normalizedRows=normalizeIncidentRows(rows);
        const {error:upsertError}=await admin.from("autonomous_guard_incidents").upsert(normalizedRows,{onConflict:"source_ref",ignoreDuplicates:true});
        if(upsertError) throw upsertError;
      }
    }
    const {data:incidents,error:incidentsError}=await admin.from("autonomous_guard_incidents").select("*").order("detected_at",{ascending:false}).limit(100);
    if(incidentsError) throw incidentsError;
    const reports:any[]=[];
    for(const incident of incidents??[]) {
      const report=await ensurePdf(admin,incident,!isCron);
      reports.push({incident_id:incident.id,...report});
    }
    if(isCron) return response({success:true,processed_incidents:(incidents??[]).length,generated_reports:reports.length,source:"scheduled",note:"Los avisos legislativos siguen pendientes de revisión; no se modifican cálculos automáticamente."});
    return response({success:true,incidents:incidents??[],reports,generated_reports:reports.length,
      note:"Los PDF documentan los eventos importados. Los avisos legislativos siguen pendientes de revisión y no alteran cálculos automáticamente."});
  } catch(error) {
    console.error("AUTONOMOUS GUARD admin error",error);
    return response({error:error instanceof Error?error.message:"No se pudo completar la operación."},500);
  }
});
