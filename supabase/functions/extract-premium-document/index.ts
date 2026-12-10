import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { getDocument } from "npm:pdfjs-dist@4.10.38/legacy/build/pdf.mjs";
import { Unzip, UnzipInflate } from "npm:fflate@0.8.2";

const ORIGIN="https://davilito12344psn-lang.github.io";
const URL=Deno.env.get("SUPABASE_URL")??"";
const KEY=Deno.env.get("SUPABASE_ANON_KEY")??Deno.env.get("SUPABASE_PUBLISHABLE_KEY")??"";
const BUCKET="premium-calculator-documents";
const MAX_BYTES=10*1024*1024;
const MAX_TEXT=50000;
const MIME_EXT:Record<string,string>={pdf:"application/pdf",txt:"text/plain",csv:"text/csv",docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",xlsx:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"};
function reply(body:unknown,status=200){return new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json; charset=utf-8","Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type","Access-Control-Max-Age":"600","Vary":"Origin","Cache-Control":"no-store, max-age=0","X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'"}})}
async function readSmallJson(req:Request,max=2048){const reader=req.body?.getReader();if(!reader)throw new Error("Request body required");const chunks:Uint8Array[]=[];let total=0;while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>max){await reader.cancel();throw new Error("Request too large");}chunks.push(value);}const bytes=new Uint8Array(total);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}const parsed=JSON.parse(new TextDecoder().decode(bytes));if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))throw new Error("Invalid request");return parsed as Record<string,unknown>;}
function decodeXml(s:string){return s.replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n))).replace(/&#x([\da-f]+);/gi,(_,n)=>String.fromCodePoint(parseInt(n,16)));}
function zipFiles(bytes:Uint8Array,needed:Set<string>){const found:Record<string,Uint8Array>={};let failure:Error|null=null;let count=0;let total=0;const unzip=new Unzip(file=>{count++;if(count>100){failure=new Error("El archivo comprimido contiene demasiados elementos.");return;}if(!needed.has(file.name))return;if((file.originalSize??0)>2*1024*1024){failure=new Error("El documento contiene una sección demasiado grande.");return;}const chunks:Uint8Array[]=[];let size=0;file.ondata=(err,chunk,final)=>{if(err){failure=new Error("No se pudo leer el documento Office.");return;}if(chunk){size+=chunk.length;total+=chunk.length;if(size>2*1024*1024||total>6*1024*1024){failure=new Error("El documento expandido supera el límite de seguridad.");file.terminate?.();return;}chunks.push(chunk);}if(final){const all=new Uint8Array(size);let offset=0;for(const c of chunks){all.set(c,offset);offset+=c.length;}found[file.name]=all;}};try{file.start();}catch{failure=new Error("Formato comprimido no compatible.");}});unzip.register(UnzipInflate);unzip.push(bytes,true);if(failure)throw failure;return found;}
async function extractPdf(bytes:Uint8Array){const pdf=await getDocument({data:bytes,disableWorker:true,isEvalSupported:false,useSystemFonts:true}).promise;try{if(pdf.numPages>40)throw new Error("El PDF supera el límite de 40 páginas por extracción.");const pages:string[]=[];for(let i=1;i<=pdf.numPages;i++){const page=await pdf.getPage(i);const content=await page.getTextContent();pages.push(content.items.map((item:any)=>typeof item.str==="string"?item.str:"").join(" "));if(pages.join("\n").length>MAX_TEXT)break;}return {text:pages.join("\n\n").slice(0,MAX_TEXT),pages:pdf.numPages};}finally{await pdf.destroy();}}
function extractDocx(bytes:Uint8Array){const files=zipFiles(bytes,new Set(["word/document.xml"]));const xml=files["word/document.xml"];if(!xml)throw new Error("El DOCX no contiene el documento principal.");const source=new TextDecoder().decode(xml);const text=[...source.matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g)].map(m=>decodeXml(m[1])).join(" ");return {text:text.slice(0,MAX_TEXT),pages:null};}
function extractXlsx(bytes:Uint8Array){const files=zipFiles(bytes,new Set(["xl/sharedStrings.xml","xl/worksheets/sheet1.xml"]));const sheet=files["xl/worksheets/sheet1.xml"];if(!sheet)throw new Error("El XLSX no contiene la primera hoja esperada.");const shared=files["xl/sharedStrings.xml"]?new TextDecoder().decode(files["xl/sharedStrings.xml"]):"";const strings=[...shared.matchAll(/<si>([\s\S]*?)<\/si>/g)].map(m=>[...m[1].matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map(x=>decodeXml(x[1])).join(""));const xml=new TextDecoder().decode(sheet);const rows=[...xml.matchAll(/<row(?:\s[^>]*)?>([\s\S]*?)<\/row>/g)].slice(0,500);const output=rows.map(row=>[...row[1].matchAll(/<c([^>]*)>([\s\S]*?)<\/c>/g)].map(cell=>{const type=/\bt="([^"]+)"/.exec(cell[1])?.[1];const value=/<v>([\s\S]*?)<\/v>/.exec(cell[2])?.[1];if(type==="s"&&value!==undefined)return strings[Number(value)]??"";const inline=[...cell[2].matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map(x=>decodeXml(x[1])).join("");return decodeXml(value??inline);} ).join(" | ")).join("\n");return {text:output.slice(0,MAX_TEXT),pages:null};}
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("origin");if(origin&&origin!==ORIGIN)return reply({error:"Origen no permitido."},403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:{"Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type","Vary":"Origin"}});
 if(req.method!=="POST")return reply({error:"Método no permitido."},405);
 if(!URL||!KEY)return reply({error:"Backend no configurado."},503);
 const auth=req.headers.get("authorization")??"";if(!auth.startsWith("Bearer "))return reply({error:"Inicia sesión con Premium o administrador."},401);
 const supabase=createClient(URL,KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{headers:{Authorization:auth}}});
 const {data:userData,error:userError}=await supabase.auth.getUser(auth.slice(7));const user=userData?.user;
 if(userError||!user)return reply({error:"Sesión no válida."},401);
 const {data:profile,error:profileError}=await supabase.from("perfiles").select("nivel,es_admin").eq("id",user.id).maybeSingle();
 if(profileError||!profile)return reply({error:"Entitlement unavailable"},403);
 if(profile.es_admin===true){const {data:assurance,error}=await supabase.auth.mfa.getAuthenticatorAssuranceLevel(auth.slice(7));if(error||assurance?.currentLevel!=="aal2")return reply({error:"El administrador debe completar la verificación MFA."},403);}
 const {data:serviceAllowed,error:serviceAccessError}=await supabase.rpc("puede_usar_servicio",{p_service_key:"personal_vault",p_action:"create"});
 if(serviceAccessError)return reply({error:"Service authorization unavailable"},503);
 if(serviceAllowed!==true&&profile.es_admin!==true)return reply({error:"Tu plan no incluye el archivo documental seguro."},403);
 let input:Record<string,unknown>;try{input=await readSmallJson(req,2048);}catch(e){const message=e instanceof Error?e.message:"Solicitud no válida.";return reply({error:message},message==="Request too large"?413:400);}
 const path=typeof input.path==="string"?input.path:"";
 if(!path.startsWith(user.id+"/")||path.length>500||path.includes("..")||path.includes("\\"))return reply({error:"Ruta de documento no válida."},400);
 const ext=path.split(".").pop()?.toLowerCase()??"";
 if(!Object.hasOwn(MIME_EXT,ext))return reply({error:"Formato no admitido. Usa PDF, DOCX, XLSX, CSV o TXT."},415);
 const {data:file,error:downloadError}=await supabase.storage.from(BUCKET).download(path);
 if(downloadError||!file)return reply({error:"No se ha podido leer el archivo privado."},404);
 let result:{text:string;pages:number|null}|null=null;let processingError:string|null=null;
 try{
  if(file.size>MAX_BYTES)throw new Error("El archivo supera el límite de 10 MB.");
  const bytes=new Uint8Array(await file.arrayBuffer());
  if(ext==="pdf"){if(new TextDecoder().decode(bytes.slice(0,5))!=="%PDF-")throw new Error("El archivo no parece ser un PDF válido.");result=await extractPdf(bytes);}
  else if(ext==="txt"||ext==="csv"){const text=new TextDecoder("utf-8",{fatal:true}).decode(bytes);result={text:text.slice(0,MAX_TEXT),pages:null};}
  else {if(bytes[0]!==0x50||bytes[1]!==0x4b)throw new Error("El archivo Office no tiene una cabecera ZIP válida.");result=ext==="docx"?extractDocx(bytes):extractXlsx(bytes);}
  if(!result.text.trim())throw new Error(ext==="pdf"?"El PDF no contiene texto seleccionable. Si es un escaneo, necesita OCR; no se ha enviado a un servicio externo.":"No se ha encontrado texto extraíble en el archivo.");
 }catch(e){processingError=e instanceof Error?e.message:"No se pudo extraer el contenido.";}
 finally{await supabase.storage.from(BUCKET).remove([path]);}
 if(processingError)return reply({error:processingError,deleted:true},422);
 return reply({success:true,fileName:path.split("/").pop()?.replace(/^[0-9a-f-]{36}_/i,"")??"documento",text:result!.text,pages:result!.pages,deleted:true,notice:"El archivo temporal se ha eliminado del almacenamiento. Revisa el texto extraído antes de usarlo; no se han rellenado automáticamente importes ni casillas."});
});