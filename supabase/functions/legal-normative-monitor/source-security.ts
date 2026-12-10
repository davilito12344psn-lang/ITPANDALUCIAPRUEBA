const OFFICIAL_SOURCE_HOSTS = new Set([
 "www.boe.es",
 "sede.agenciatributaria.gob.es",
 "web.araba.eus",
 "www.bizkaia.eus",
 "egoitza.gipuzkoa.eus",
 "www.gipuzkoa.eus",
 "www.inclusion.gob.es",
]);
export function assertOfficialSourceUrl(raw:string):URL{
 if(typeof raw!=="string"||raw.length<10||raw.length>2048)throw new Error("Official source URL rejected");
 let url:URL;try{url=new URL(raw);}catch{throw new Error("Official source URL rejected");}
 if(url.protocol!=="https:"||url.username!==""||url.password!==""||url.port!==""||!OFFICIAL_SOURCE_HOSTS.has(url.hostname.toLowerCase())){
  throw new Error("Official source host or URL scheme is not allowlisted");
 }
 url.hash="";return url;
}
