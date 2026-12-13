import { createHash } from "node:crypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";
const registry = JSON.parse(await readFile("config/fiscal-official-sources.json","utf8"));
const statePath = ".cache/fiscal-official-sources-state.json";
await mkdir(".cache",{recursive:true});
let previous = {}; try { previous = JSON.parse(await readFile(statePath,"utf8")); } catch {}
const next = {}; const changes = []; const failures = [];
for (const source of registry.sources) {
  try {
    const response = await fetch(source.url,{redirect:"follow",headers:{"user-agent":"ITPRF-Andalucia-Fiscal-Monitor/1.0 (official-source-change-detection)"},signal:AbortSignal.timeout(25000)});
    if (!response.ok) throw new Error("HTTP "+response.status);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length > 20*1024*1024) throw new Error("Respuesta superior a 20 MB");
    const hash = createHash("sha256").update(bytes).digest("hex");
    const item = {hash,checkedAt:new Date().toISOString(),status:response.status,etag:response.headers.get("etag"),lastModified:response.headers.get("last-modified"),finalUrl:response.url};
    next[source.id] = item;
    if (previous[source.id] && previous[source.id].hash !== hash) changes.push({source,oldHash:previous[source.id].hash,newHash:hash,checkedAt:item.checkedAt});
    if (!previous[source.id]) changes.push({source,oldHash:null,newHash:hash,checkedAt:item.checkedAt,initialBaseline:true});
    console.log("OK "+source.id+" "+hash);
  } catch (error) { failures.push({id:source.id,url:source.url,error:String(error)}); console.log("::warning::Fuente no disponible "+source.id+": "+String(error)); }
}
await writeFile(statePath,JSON.stringify(next,null,2));
const lines = ["# Vigilancia de legislación fiscal oficial","", "- Fecha UTC: "+new Date().toISOString(), "- Fuentes registradas: "+registry.sources.length, "- Fuentes consultadas correctamente: "+Object.keys(next).length, "- Cambios de contenido detectados: "+changes.length, "- Fuentes con error de consulta: "+failures.length, "", "> Este monitor detecta cambios de contenido en fuentes oficiales. No interpreta por sí solo si un cambio altera el derecho vigente ni modifica fórmulas. Cada cambio requiere comparar la publicación, texto consolidado, entrada en vigor, devengo, ámbito territorial y régimen transitorio antes de proponer una corrección.", "", "## Cambios detectados"];
for (const c of changes) lines.push("- **"+c.source.name+"** ("+c.source.scope+"): "+(c.initialBaseline?"Primera captura de referencia":"El contenido ha cambiado")+". URL: "+c.source.url);
if (!changes.length) lines.push("- Ningún cambio de contenido respecto a la captura anterior.");
lines.push("","## Fuentes no disponibles");
for (const f of failures) lines.push("- "+f.id+": "+f.error+" — "+f.url);
const report=lines.join("\n"); await writeFile("fiscal-legislation-monitor.md",report);
if (process.env.GITHUB_STEP_SUMMARY) await writeFile(process.env.GITHUB_STEP_SUMMARY,report);
if (process.env.GITHUB_OUTPUT) await writeFile(process.env.GITHUB_OUTPUT,"changes="+(changes.length>0)+"\nchange_count="+changes.length+"\nfailures="+failures.length+"\n",{flag:"a"});
if (failures.length === registry.sources.length) process.exitCode=1;