const url = "https://yfshrpzfvmrrpwscjhjz.supabase.co/functions/v1/site-visitor";
const origin = "https://davilito12344psn-lang.github.io";
const apiKey = "sb_publishable_FPdaQJWvAYb44BH5k3qYTg_8vBysciL";

const badOrigin = await fetch(url, { method:"POST", headers:{Origin:"https://attacker.example",apikey:apiKey,"Content-Type":"application/json"}, body:"{}", signal:AbortSignal.timeout(15000) });
if (badOrigin.status !== 403) throw new Error("site visitor: expected invalid-origin HTTP 403, got "+badOrigin.status);
const badKey = await fetch(url, { method:"POST", headers:{Origin:origin,apikey:"invalid-key","Content-Type":"application/json"}, body:"{}", signal:AbortSignal.timeout(15000) });
if (badKey.status !== 401) throw new Error("site visitor: expected invalid API key HTTP 401, got "+badKey.status);
for (let attempt=1; attempt<=61; attempt++) {
 const response=await fetch(url,{method:"POST",headers:{Origin:origin,apikey:apiKey,"Content-Type":"application/json"},body:"{}",signal:AbortSignal.timeout(15000)});
 const expected=attempt<=60?400:429;
 if(response.status!==expected){const body=await response.text().catch(()=>"");throw new Error("site visitor: attempt "+attempt+" expected HTTP "+expected+", got "+response.status+". "+body.slice(0,160));}
}
console.log("site visitor STAGING: origin 403, invalid key 401, 60 requests rejected as invalid payload, attempt 61 rate-limited (429).");
