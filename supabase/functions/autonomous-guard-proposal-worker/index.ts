import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.120.0";

const REPOSITORY="davilito12344psn-lang/ITPANDALUCIAPRUEBA";
const CLAIM_WORKFLOW_REF=REPOSITORY+"/.github/workflows/autonomous-guard-approved-proposals.yml@refs/heads/main";
const MERGE_WORKFLOW_REF=REPOSITORY+"/.github/workflows/autonomous-guard-approved-proposal-merge.yml@refs/heads/main";
const AUDIENCE="itprf-autonomous-guard";
const SUPABASE_URL=Deno.env.get("SUPABASE_URL")??"";
const SERVICE_KEY=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")??"";

function json(body:unknown,status=200){return new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});}
function decode(value:string){const padded=value.replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-value.length%4)%4);return Uint8Array.from(atob(padded),c=>c.charCodeAt(0));}
function decodePart<T>(value:string):T{return JSON.parse(new TextDecoder().decode(decode(value))) as T;}
async function verify(token:string):Promise<{workflow:string;event:string}>{
 const parts=token.split(".");if(parts.length!==3)throw new Error("malformed");
 const header=decodePart<{kid?:string;alg?:string}>(parts[0]);const claims=decodePart<Record<string,unknown>>(parts[1]);
 if(header.alg!=="RS256"||!header.kid)throw new Error("algorithm");
 const response=await fetch("https://token.actions.githubusercontent.com/.well-known/jwks",{signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw new Error("jwks");
 const jwks=await response.json();const jwk=(jwks.keys??[]).find((key:Record<string,unknown>)=>key.kid===header.kid);if(!jwk)throw new Error("kid");
 const key=await crypto.subtle.importKey("jwk",jwk,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);
 const signature=decode(parts[2]);const sig=signature.buffer.slice(signature.byteOffset,signature.byteOffset+signature.byteLength) as ArrayBuffer;
 const signed=new TextEncoder().encode(parts[0]+"."+parts[1]);const data=signed.buffer.slice(signed.byteOffset,signed.byteOffset+signed.byteLength) as ArrayBuffer;
 if(!await crypto.subtle.verify("RSASSA-PKCS1-v1_5",key,sig,data))throw new Error("signature");
 const now=Math.floor(Date.now()/1000);const aud=claims.aud;const audience=aud===AUDIENCE||(Array.isArray(aud)&&aud.includes(AUDIENCE));
 const workflow=String(claims.workflow_ref??"");
 const event=String(claims.event_name??"");
 const trustedClaim=workflow===CLAIM_WORKFLOW_REF&&["schedule","workflow_dispatch"].includes(event);
 const trustedMerge=workflow===MERGE_WORKFLOW_REF&&event==="workflow_run";
 if(claims.iss!=="https://token.actions.githubusercontent.com"||!audience||typeof claims.exp!=="number"||claims.exp<now||(typeof claims.nbf==="number"&&claims.nbf>now+30)||claims.repository!==REPOSITORY||claims.ref!=="refs/heads/main"||(!trustedClaim&&!trustedMerge))throw new Error("claims");
 return {workflow,event};
}
Deno.serve(async(req:Request)=>{
 if(req.method!=="POST")return json({error:"Method not allowed"},405);
 const auth=req.headers.get("authorization")??"";if(!auth.startsWith("Bearer ")||auth.length>12000)return json({error:"GitHub OIDC required"},401);
 let workflowIdentity:{workflow:string;event:string};
 try{workflowIdentity=await verify(auth.slice(7));}catch{return json({error:"GitHub workflow identity rejected"},403);}
 if(!SUPABASE_URL||!SERVICE_KEY)return json({error:"Worker is not configured"},503);
 let body:any;try{const raw=await req.text();if(raw.length>4000)return json({error:"Request too large"},413);body=JSON.parse(raw);}catch{return json({error:"Invalid JSON"},400);}
 const admin=createClient(SUPABASE_URL,SERVICE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
 try{
  if(body.action==="authorize_merge"){
   if(workflowIdentity.workflow!==MERGE_WORKFLOW_REF)return json({error:"Merge authorization is restricted to the protected merge workflow"},403);
   const id=String(body.proposal_id??"");
   const number=Number(body.github_pr_number);
   const headSha=String(body.head_sha??"");
   if(!/^[0-9a-f-]{36}$/i.test(id)||!Number.isInteger(number)||number<1||!/^[0-9a-f]{40}$/i.test(headSha))return json({error:"Invalid merge authorization payload"},400);
   const {data:proposal,error:proposalError}=await admin.from("autonomous_guard_proposals")
    .select("id,status,reviewed_by,patch_sha256,github_pr_number")
    .eq("id",id).maybeSingle();
   if(proposalError)throw proposalError;
   if(!proposal||proposal.status!=="pr_open"||!proposal.reviewed_by||Number(proposal.github_pr_number)!==number||!proposal.patch_sha256)
    return json({error:"Proposal has no current owner approval or matching open PR"},409);
   const {data:decision,error:decisionError}=await admin.from("autonomous_guard_decisions")
    .select("decision,proposal_sha256,created_at").eq("proposal_id",id).eq("decision","approved")
    .order("created_at",{ascending:false}).limit(1).maybeSingle();
   if(decisionError)throw decisionError;
   if(!decision||decision.proposal_sha256!==proposal.patch_sha256)
    return json({error:"No matching durable owner approval exists"},409);
   const pullResponse=await fetch("https://api.github.com/repos/"+REPOSITORY+"/pulls/"+number,{
    headers:{"Accept":"application/vnd.github+json","User-Agent":"ITPRF-AUTONOMOUS-GUARD"},
    signal:AbortSignal.timeout(10000)
   });
   if(!pullResponse.ok)return json({error:"Could not verify the GitHub pull request"},502);
   const pull=await pullResponse.json();
   const expectedBranch="autonomous/proposal-"+id;
   const marker="<!-- autonomous-guard-proposal:"+id+" -->";
   if(pull.state!=="open"||pull.base?.ref!=="main"||pull.head?.ref!==expectedBranch||
      pull.head?.sha!==headSha||pull.head?.repo?.full_name!==REPOSITORY||
      pull.user?.login!=="github-actions[bot]"||!String(pull.title??"").startsWith("AUTONOMOUS GUARD: propuesta autorizada ")||
      !String(pull.body??"").includes(marker))
    return json({error:"GitHub PR identity does not match the approved proposal"},409);
   return json({success:true,authorized:true,proposal_id:id,github_pr_number:number,head_sha:headSha});
  }
  if(body.action==="claim"){
   if(workflowIdentity.workflow!==CLAIM_WORKFLOW_REF)return json({error:"Claim is restricted to the approved-proposal queue workflow"},403);
   const {data:openRows,error:openError}=await admin.from("autonomous_guard_proposals").select("id,github_pr_number").eq("status","pr_open").not("github_pr_number","is",null).limit(50);
   if(openError)throw openError;
   for(const row of openRows??[]){
    try{
     const response=await fetch("https://api.github.com/repos/"+REPOSITORY+"/pulls/"+row.github_pr_number,{headers:{"Accept":"application/vnd.github+json","User-Agent":"ITPRF-AUTONOMOUS-GUARD"}});
     if(!response.ok)continue;
     const pull=await response.json();
     if(pull.merged_at){
      await admin.from("autonomous_guard_proposals").update({status:"merged",updated_at:new Date().toISOString(),implementation_error:null}).eq("id",row.id).eq("status","pr_open");
     }else if(pull.state==="closed"){
      await admin.from("autonomous_guard_proposals").update({status:"failed",updated_at:new Date().toISOString(),implementation_error:"La PR se cerró sin fusionarse. La propuesta requiere una nueva revisión. "}).eq("id",row.id).eq("status","pr_open");
     }
    }catch(error){console.warn("Could not reconcile Guard proposal PR",row.id);}
   }
   const {data,error}=await admin.rpc("claim_autonomous_guard_proposal");if(error)throw error;
   return json({success:true,proposal:data??null});
  }
  if(body.action==="finish"){
   if(workflowIdentity.workflow!==CLAIM_WORKFLOW_REF)return json({error:"Completion is restricted to the approved-proposal queue workflow"},403);
   const id=String(body.proposal_id??"");const result=String(body.result??"");
   if(!/^[0-9a-f-]{36}$/i.test(id)||!["pr_open","failed"].includes(result))return json({error:"Invalid completion payload"},400);
   const patch:any={status:result,updated_at:new Date().toISOString()};
   if(result==="pr_open"){
    const url=String(body.github_pr_url??"");const number=Number(body.github_pr_number);
    if(!/^https:\/\/github\.com\/davilito12344psn-lang\/ITPANDALUCIAPRUEBA\/pull\/\d+$/.test(url)||!Number.isInteger(number)||number<1)return json({error:"Invalid pull request reference"},400);
    patch.github_pr_url=url;patch.github_pr_number=number;patch.implementation_error=null;
   }else patch.implementation_error=String(body.error??"Implementation failed").slice(0,4000);
   const {data,error}=await admin.from("autonomous_guard_proposals").update(patch).eq("id",id).eq("status","implementing").select("id,status,github_pr_url,implementation_error").maybeSingle();
   if(error)throw error;if(!data)return json({error:"Proposal is not in implementing state"},409);
   return json({success:true,proposal:data});
  }
  return json({error:"Unknown worker action"},400);
 }catch(error){console.error("AUTONOMOUS GUARD proposal worker error",error);return json({error:"Proposal worker operation failed"},500);}
});
