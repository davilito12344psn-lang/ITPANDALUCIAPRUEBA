import { assertOfficialSourceUrl } from "./source-security.ts";
Deno.test("accepts configured official source hosts over HTTPS",()=>{
 for(const host of ["www.boe.es","sede.agenciatributaria.gob.es","web.araba.eus","www.bizkaia.eus","egoitza.gipuzkoa.eus","www.gipuzkoa.eus","www.inclusion.gob.es"]){
  if(assertOfficialSourceUrl("https://"+host+"/normativa").hostname!==host)throw new Error("Unexpected host");
 }
});
Deno.test("rejects unsafe schemes, internal hosts and arbitrary destinations",()=>{
 for(const value of ["http://www.boe.es/","https://example.com/","https://localhost/","https://127.0.0.1/","https://169.254.169.254/latest/meta-data/","https://metadata.google.internal/"]){
  let rejected=false;try{assertOfficialSourceUrl(value);}catch{rejected=true;}
  if(!rejected)throw new Error("Unsafe URL accepted: "+value);
 }
});
Deno.test("rejects credentials and nonstandard ports",()=>{
 for(const value of ["https://user:pass@www.boe.es/","https://www.boe.es:8443/"]){
  let rejected=false;try{assertOfficialSourceUrl(value);}catch{rejected=true;}
  if(!rejected)throw new Error("Unsafe URL accepted: "+value);
 }
});
