import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { assertOfficialSourceUrl } from "./source-security.ts";
const URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
async function hashClientIp(value: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(SERVICE), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const digest = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}
async function consumeMonitorLimit(req: Request, monitorKey: string): Promise<boolean> {
  const clientIp = (req.headers.get("cf-connecting-ip") || req.headers.get("x-real-ip") || "").trim();
  if (!clientIp || clientIp.length > 80) throw new Error("Client IP unavailable");
  const ipHash = await hashClientIp(clientIp);
  const response = await fetch(URL + "/rest/v1/rpc/consume_monitor_rate_limit", {
    method: "POST",
    headers: headers,
    body: JSON.stringify({ p_monitor_key: monitorKey, p_ip_hash: ipHash, p_limit: 30, p_window_seconds: 300 }),
    signal: AbortSignal.timeout(5000)
  });
  if (!response.ok) throw new Error("Monitor rate limit unavailable");
  return await response.json() === true;
}

const headers = { apikey: SERVICE, Authorization: "Bearer " + SERVICE, "Content-Type": "application/json" };
async function readJsonLimited(req: Request, maxBytes = 2048): Promise<any> {
 const declared = Number(req.headers.get("content-length") || 0);
 if (Number.isFinite(declared) && declared > maxBytes) throw new Error("Request body too large");
 if (!req.body) return {};
 const reader = req.body.getReader(), chunks: Uint8Array[] = [];
 let total = 0;
 try {
  while (true) {
   const {done,value}=await reader.read(); if(done)break;
   total+=value.byteLength;
   if(total>maxBytes){await reader.cancel();throw new Error("Request body too large");}
   chunks.push(value);
  }
 } finally { reader.releaseLock(); }
 const bytes=new Uint8Array(total);let offset=0;
 for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
 return JSON.parse(new TextDecoder().decode(bytes));
}
async function readResponseLimited(response: Response, maxBytes=12*1024*1024): Promise<string> {
 if(!response.body)return "";
 const reader=response.body.getReader(),chunks:Uint8Array[]=[];let total=0;
 try {
  while(true){
   const {done,value}=await reader.read();if(done)break;
   total+=value.byteLength;
   if(total>maxBytes){await reader.cancel();throw new Error("Official source response exceeds size limit");}
   chunks.push(value);
  }
 } finally { reader.releaseLock(); }
 const bytes=new Uint8Array(total);let offset=0;
 for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
 return new TextDecoder().decode(bytes);
}
async function fetchOfficialSource(rawUrl:string):Promise<Response>{
 let target=assertOfficialSourceUrl(rawUrl);
 for(let redirects=0;redirects<=3;redirects++){
  const response=await fetch(target,{
   headers:{"User-Agent":"ITPRF-Andalucia-LegalMonitor/1.2","Accept":"application/xml,text/xml,text/html,application/xhtml+xml,*/*","Cache-Control":"no-cache"},
   signal:AbortSignal.timeout(12000),redirect:"manual"
  });
  if(![301,302,303,307,308].includes(response.status))return response;
  const location=response.headers.get("location");
  await response.body?.cancel();
  if(!location||redirects===3)throw new Error("Official source redirect rejected");
  target=assertOfficialSourceUrl(new URL(location,target).toString());
 }
 throw new Error("Official source redirect limit exceeded");
}

async function rest(path: string, init: RequestInit = {}) {
 const r=await fetch(URL+"/rest/v1/"+path,{...init,headers:{...headers,...(init.headers||{})}});
 const t=await r.text(); if(!r.ok) throw new Error("Supabase "+r.status+": "+t.slice(0,350));
 try{return t?JSON.parse(t):null}catch{return t}
}
async function sha(s:string){const d=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return [...new Uint8Array(d)].map(x=>x.toString(16).padStart(2,"0")).join("")}
function plain(s:string){return s.replace(/<script[\s\S]*?<\/script>/gi," ").replace(/<style[\s\S]*?<\/style>/gi," ").replace(/<[^>]+>/g," ").replace(/&nbsp;/gi," ").replace(/&amp;/gi,"&").replace(/&lt;/gi,"<").replace(/&gt;/gi,">").replace(/&quot;/gi,'"').replace(/&#39;/gi,"'").replace(/&#x([0-9a-f]+);/gi,(_,h)=>String.fromCodePoint(parseInt(h,16))).replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n))).replace(/\s+/g," ").trim()}
function json(x:unknown,status=200){return new Response(JSON.stringify(x),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}})}
Deno.serve(async(req)=>{
 if(req.method!=="POST")return json({error:"POST required"},405);
 const token=(req.headers.get("x-boe-monitor-token")||"").trim();
 if(!token||token.length>512)return json({error:"Unauthorized"},401);
 let auth:Response;
 try{
  auth=await fetch(URL+"/rest/v1/rpc/verify_boe_modelo303_monitor_token",{
   method:"POST",headers,body:JSON.stringify({p_token:token}),signal:AbortSignal.timeout(5000)
  });
 }catch{return json({error:"No se pudo verificar la credencial."},503);}
 if(!auth.ok||(await auth.text()).trim()!=="true")return json({error:"Unauthorized"},401);
 let rateAllowed:boolean;
 try{rateAllowed=await consumeMonitorLimit(req,"legal-normative-monitor");}
 catch{return json({error:"No se pudo verificar el límite de seguridad."},503);}
 if(!rateAllowed)return json({error:"Límite de solicitudes alcanzado."},429);
 let body:any={};
 try{body=await readJsonLimited(req);}catch{return json({error:"Cuerpo JSON inválido o demasiado grande."},400);}
 const force=body?.force===true;
 const now=new Date();
 const staleBefore=new Date(now.getTime()-10*60*1000).toISOString();
 await rest("legal_normative_monitor_runs?status=eq.running&started_at=lt."+encodeURIComponent(staleBefore),{method:"PATCH",headers:{Prefer:"return=minimal"},body:JSON.stringify({status:"error",finished_at:now.toISOString(),errors:["Ejecución cerrada como obsoleta: superó 10 minutos sin finalizar."]})});
 const active=await rest("legal_normative_monitor_runs?status=eq.running&started_at=gte."+encodeURIComponent(staleBefore)+"&select=id,started_at&limit=1");
 if(active?.length)return json({status:"already_running",active_run_id:active[0].id,started_at:active[0].started_at},202);
 const started=new Date();
 const runs=await rest("legal_normative_monitor_runs",{method:"POST",headers:{Prefer:"return=representation"},body:JSON.stringify({status:"running",triggered_by:force?"manual_force":"cron_or_manual"})});
 const runId=runs?.[0]?.id;
 const sources=await rest("legal_normative_sources?enabled=eq.true&select=*");
 const checked:string[]=[],skipped:string[]=[],changed:string[]=[],errors:string[]=[];
 for(const s of sources||[]){
  if(s.id==="boe-daily-sumario")continue;
  const last=s.last_checked_at?new Date(s.last_checked_at).getTime():0;
  const interval=Math.max(60,Number(s.check_interval_minutes)||240)*60000;
  if(!force&&last&&Date.now()-last<interval){skipped.push(s.id);continue;}
  try{
   const response=await fetchOfficialSource(s.source_url);
   if(!response.ok)throw new Error("HTTP "+response.status);
   const raw=await readResponseLimited(response); if(raw.length<200)throw new Error("Respuesta oficial demasiado corta");
   const text=plain(raw); if(text.length<120)throw new Error("Contenido extraído insuficiente");
   const hash=await sha(text);
   const old=await rest("legal_normative_snapshots?source_id=eq."+encodeURIComponent(s.id)+"&select=content_hash");
   const previous=old?.[0]?.content_hash||null, isChanged=previous!==null&&previous!==hash;
   const version=response.headers.get("last-modified")||response.headers.get("etag")||null;
   const fmt=(response.headers.get("content-type")||"").includes("xml")?"xml":"html_or_text";
   await rest("legal_normative_versions?on_conflict=source_id,content_hash",{method:"POST",headers:{Prefer:"resolution=ignore-duplicates,return=minimal"},body:JSON.stringify({source_id:s.id,content_hash:hash,content_text:text,raw_content:fmt==="xml"?raw:null,content_format:fmt,source_version:version,source_url:s.source_url})});
   await rest("legal_normative_snapshots?on_conflict=source_id",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify({source_id:s.id,fetched_at:new Date().toISOString(),content_hash:hash,content_excerpt:text.slice(0,12000),content_text:text,raw_content:fmt==="xml"?raw:null,content_format:fmt,source_version:version,http_status:response.status,source_metadata:{content_type:response.headers.get("content-type"),bytes:raw.length,boe_id:s.boe_id}})});
   await rest("legal_normative_sources?id=eq."+encodeURIComponent(s.id),{method:"PATCH",headers:{Prefer:"return=minimal"},body:JSON.stringify({last_checked_at:new Date().toISOString(),last_changed_at:isChanged?new Date().toISOString():s.last_changed_at,last_hash:hash,last_http_status:response.status,last_error:null,updated_at:new Date().toISOString()})});
   checked.push(s.id);
   if(isChanged){
    changed.push(s.id);
    await rest("legal_normative_events",{method:"POST",headers:{Prefer:"return=minimal"},body:JSON.stringify({source_id:s.id,previous_hash:previous,current_hash:hash,title:"Cambio detectado: "+s.title,summary:"El texto oficial ha cambiado. Requiere comparación jurídica antes de actualizar criterios o simuladores.",source_url:s.source_url,source_metadata:{version,format:fmt,excerpt:text.slice(0,9000)}})});
   }
   if(s.source_group==="BOE" && fmt==="xml"){
    const blocks=[...raw.matchAll(/<bloque\b([^>]*)>([\s\S]*?)<\/bloque>/gi)];
    const articleRows:any[]=[];
    for(const m of blocks.slice(0,2000)){
     const attrs=m[1]||"", body=m[2]||"";
     const titleMatch=attrs.match(/\btitulo="([^"]+)"/i);
     const title=titleMatch?plain(titleMatch[1]):"";
     if(!/^art[ií]culo\s+\d+[a-zºª]*(?:\s+(?:bis|ter))?/i.test(title))continue;
     const versions=[...body.matchAll(/<version\b([^>]*)>([\s\S]*?)<\/version>/gi)];
     if(!versions.length)continue;
     versions.sort((a,b)=>{
      const da=(a[1].match(/\bfecha_publicacion="([^"]+)"/i)||[])[1]||"";
      const db=(b[1].match(/\bfecha_publicacion="([^"]+)"/i)||[])[1]||"";
      return da.localeCompare(db);
     });
     const articleText=plain((versions[versions.length-1][2]||"").replace(/<\/p>/gi,"\n"));
     if(articleText.length<60)continue;
     articleRows.push({source_id:s.id,article_ref:title,article_title:title,article_text:articleText,content_hash:await sha(articleText),source_url:s.source_url});
    }
    if(articleRows.length){
     await rest("legal_normative_articles?on_conflict=source_id,article_ref,content_hash",{method:"POST",headers:{Prefer:"resolution=ignore-duplicates,return=minimal"},body:JSON.stringify(articleRows)});
    }
   }
  }catch(e){
   const msg=s.id+": "+(e instanceof Error?e.message:"Error");errors.push(msg);
   await rest("legal_normative_sources?id=eq."+encodeURIComponent(s.id),{method:"PATCH",headers:{Prefer:"return=minimal"},body:JSON.stringify({last_error:msg.slice(0,1200),updated_at:new Date().toISOString()})}).catch(()=>null);
  }
 }

 // Discover daily BOE publications through the official open-data API.
 try {
  const sumarioSource=(sources||[]).find((x:any)=>x.id==="boe-daily-sumario");
  if(sumarioSource){
   const last=sumarioSource.last_checked_at?new Date(sumarioSource.last_checked_at).getTime():0;
   const interval=Math.max(60,Number(sumarioSource.check_interval_minutes)||240)*60000;
   if(force||!last||Date.now()-last>=interval){

    const dates=[0,1].map(n=>{const d=new Date();d.setUTCDate(d.getUTCDate()-n);return d.toISOString().slice(0,10).replace(/-/g,"");});
    const terms=["extranjería","extranjeria","inmigración","inmigracion","nacionalidad española","nacionalidad de españoles","arraigo","protección internacional","proteccion internacional","derecho de asilo","solicitantes de asilo","autorización de residencia","autorizacion de residencia","residencia temporal","reagrupación familiar","reagrupacion familiar","permiso de trabajo","reglamento de extranjería","reglamento de extranjeria","ley orgánica 4/2000","ley organica 4/2000","real decreto 1155/2024"];
    const allItems:any[]=[];
    for(const date of dates){
     const u="https://www.boe.es/datosabiertos/api/boe/sumario/"+date;
     const response=await fetch(u,{headers:{"Accept":"application/xml","User-Agent":"ITPRF-Andalucia-LegalMonitor/1.3"},signal:AbortSignal.timeout(15000)});
     if(response.status===404)continue;
     if(!response.ok)throw new Error("BOE sumario "+date+" HTTP "+response.status);
     const xml=await response.text();
     if(xml.length<100)throw new Error("BOE sumario "+date+" vacío o incompleto");
     const itemMatches=[...xml.matchAll(/<item\b([^>]*)>([\s\S]*?)<\/item>/gi)];
     for(const m of itemMatches){
      const attrs=m[1]||"", body=m[2]||"", all=plain(body);
      const id=(body.match(/BOE-[A-Z]-\d{4}-\d+/i)||attrs.match(/BOE-[A-Z]-\d{4}-\d+/i)||[])[0];
      if(!id)continue;
      const val=(tag:string)=>{const re=new RegExp("<"+tag+"(?:\\s[^>]*)?>([\\s\\S]*?)<\\/"+tag+">","i");const z=body.match(re);return z?plain(z[1]):null;};
      const title=val("titulo")||val("título")||all.slice(0,500)||id;
      const department=val("departamento")||val("organismo");
      const section=val("seccion")||val("sección");
      const html=val("url_html")||val("urlHtml")||("https://www.boe.es/diario_boe/txt.php?id="+id);
      const xmlUrl=val("url_xml")||val("urlXml");
      const pdf=val("texto")||val("url_pdf")||val("urlPdf");
      const lower=title.toLocaleLowerCase("es");
      const matched=terms.filter(t=>lower.includes(t));
      allItems.push({boe_id:id,publication_date:date.slice(0,4)+"-"+date.slice(4,6)+"-"+date.slice(6,8),title:title.slice(0,2000),department,section,url_html:html,url_xml:xmlUrl,url_pdf:pdf,is_relevant:matched.length>0,matched_terms:matched,raw_metadata:{sumario_date:date,raw_excerpt:body.slice(0,3000)}});
     }
    }
    const dateIso=dates.map(d=>d.slice(0,4)+"-"+d.slice(4,6)+"-"+d.slice(6,8));
    const existing=await rest("legal_normative_boe_items?publication_date=in.("+dateIso.join(",")+")&select=boe_id,is_relevant");
    const known=new Map((existing||[]).map((x:any)=>[x.boe_id,x.is_relevant]));
    const relevantEvents:any[]=[];
    for(const item of allItems){
     if(item.is_relevant&&known.get(item.boe_id)!==true){
      const h=await sha(item.boe_id+"|"+item.title+"|"+(item.url_html||""));
      relevantEvents.push({source_id:"boe-daily-sumario",previous_hash:null,current_hash:h,title:"Nueva publicación BOE relacionada con Extranjería: "+item.title.slice(0,450),summary:"Publicación detectada automáticamente en el sumario diario. Requiere revisión humana para determinar su alcance y si afecta a procedimientos o criterios del simulador.",source_url:item.url_html,source_metadata:{boe_id:item.boe_id,publication_date:item.publication_date,department:item.department,section:item.section,matched_terms:item.matched_terms,url_xml:item.url_xml,url_pdf:item.url_pdf}});
     }
    }
    if(allItems.length)await rest("legal_normative_boe_items?on_conflict=boe_id",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify(allItems)});
    if(relevantEvents.length)await rest("legal_normative_events",{method:"POST",headers:{Prefer:"return=minimal"},body:JSON.stringify(relevantEvents)});
    const discovered=allItems.length, relevantNew=relevantEvents.length;
    await rest("legal_normative_sources?id=eq.boe-daily-sumario",{method:"PATCH",headers:{Prefer:"return=minimal"},body:JSON.stringify({last_checked_at:new Date().toISOString(),last_http_status:200,last_error:null,updated_at:new Date().toISOString()})});
    checked.push("boe-daily-sumario");
    if(relevantNew)changed.push("boe-daily-sumario");
   } else { skipped.push("boe-daily-sumario"); }
  }
 } catch(e) {
  const msg="boe-daily-sumario: "+(e instanceof Error?e.message:"Error");
  errors.push(msg);
  await rest("legal_normative_sources?id=eq.boe-daily-sumario",{method:"PATCH",headers:{Prefer:"return=minimal"},body:JSON.stringify({last_error:msg.slice(0,1200),updated_at:new Date().toISOString()})}).catch(()=>null);
 }

 const status=errors.length===0?"ok":checked.length?"partial":"error";
 if(runId)await rest("legal_normative_monitor_runs?id=eq."+runId,{method:"PATCH",headers:{Prefer:"return=minimal"},body:JSON.stringify({finished_at:new Date().toISOString(),status,sources_checked:checked.length,sources_changed:changed.length,errors})});
 return json({status,started_at:started.toISOString(),finished_at:new Date().toISOString(),sources_checked:checked.length,sources_skipped:skipped.length,sources_changed:changed.length,checked,skipped,changed,errors});
});