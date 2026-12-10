import { assertOfficialPageUrl, readLimitedText, discardRequestLimited } from "./source-security.ts";
Deno.test("accepts only configured official page hosts over HTTPS",()=>{
 for(const host of ["sede.agenciatributaria.gob.es","www.hacienda.gob.es","www.boe.es"]){
  if(assertOfficialPageUrl("https://"+host+"/noticias").hostname!==host)throw new Error("Unexpected host");
 }
});
Deno.test("rejects unsafe schemes, internal hosts, credentials and ports",()=>{
 for(const value of ["http://www.boe.es/","https://example.com/","https://localhost/","https://127.0.0.1/","https://169.254.169.254/latest/meta-data/","https://metadata.google.internal/","https://user:pass@www.boe.es/","https://www.boe.es:8443/"]){
  let rejected=false;try{assertOfficialPageUrl(value);}catch{rejected=true;}
  if(!rejected)throw new Error("Unsafe URL accepted: "+value);
 }
});
Deno.test("enforces response byte limits",async()=>{
 if(await readLimitedText(new Response("hello"),5)!=="hello")throw new Error("Response text mismatch");
 let rejected=false;try{await readLimitedText(new Response("hello world"),5);}catch{rejected=true;}
 if(!rejected)throw new Error("Oversized response accepted");
});
Deno.test("enforces request body byte limits",async()=>{
 await discardRequestLimited(new Request("https://example.test",{method:"POST",body:"x"}),1);
 let rejected=false;try{await discardRequestLimited(new Request("https://example.test",{method:"POST",body:"oversized"}),1);}catch{rejected=true;}
 if(!rejected)throw new Error("Oversized request accepted");
});
