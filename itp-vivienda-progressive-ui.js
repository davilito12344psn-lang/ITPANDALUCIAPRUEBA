/* ITPRF · interfaz territorial progresiva de vivienda */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const territoryPrefixes = {
    andalucia:["house-andalucia-","house-premium-andalucia-"],
    asturias:["house-asturias-","house-premium-asturias-"],
    canarias:["house-canarias-","house-premium-canarias-"],
    cantabria:["house-cantabria-","house-premium-cantabria-"],
    aragon:["house-aragon-","house-premium-aragon-"],
    baleares:["house-balearic-","house-premium-balearic-"],
    cataluna:["house-catalonia-","house-premium-catalonia-"],
    extremadura:["house-ext-","house-premium-ext-"],
    galicia:["house-galicia-","house-premium-galicia-"],
    madrid:["house-madrid-","house-premium-madrid-"],
    murcia:["house-murcia-","house-premium-murcia-"],
    rioja:["house-rioja-","house-premium-rioja-"],
    valencia:["house-valencia-","house-premium-valencia-"],
    "castilla-leon":["house-cyl-","house-premium-cyl-"],
    navarra:["house-navarra-","house-premium-navarra-"]
  };
  const shared=["house-premium-age","house-premium-children","house-premium-first-home","house-premium-mortgage","house-premium-qualified-lender","house-premium-property-value","house-premium-reference","house-premium-appraisal","house-premium-rural-zone","house-premium-full-ownership","house-premium-prior-home","house-premium-prior-home-sold","house-premium-all-buyers-under36"];
  function groupOf(field,premium){
    const ids=[...field.querySelectorAll("input[id],select[id],textarea[id]")].map(el=>el.id);
    if(!ids.length)return null;
    if(premium&&ids.some(id=>shared.includes(id)))return "shared";
    for(const [region,prefixes] of Object.entries(territoryPrefixes)){
      if(ids.some(id=>id.startsWith(prefixes[premium?1:0])))return region;
    }
    if(!premium&&ids.some(id=>["house-province","house-type","house-area","house-plot","house-homes-count","house-no-other-home","house-deed-declaration"].includes(id)||id.startsWith("house-foral-")))return "pais-vasco";
    return null;
  }
  function applyRegion(region,premium){
    const root=$(premium?"house-premium-content":"house-reduced");
    const grid=root?.querySelector(".house-grid");
    if(!grid)return;
    grid.querySelectorAll(":scope > .house-field").forEach(field=>{
      const group=groupOf(field,premium);
      if(group)field.hidden=group!=="shared"&&group!==region;
    });
    if(!premium){
      const profileWrap=$("house-profile")?.closest(".house-field");
      if(profileWrap)profileWrap.hidden=!["andalucia","asturias","cantabria","pais-vasco"].includes(region);
    }
  }
  function syncRegion(source){
    const free=$("house-region"),premium=$("house-premium-region");
    const region=source?.value||free?.value||premium?.value||"andalucia";
    if(free&&free.value!==region)free.value=region;
    if(premium&&premium.value!==region)premium.value=region;
    applyRegion(region,false);applyRegion(region,true);
  }
  function setup(){
    const free=$("house-region"),premium=$("house-premium-region");
    free?.addEventListener("change",()=>syncRegion(free));
    premium?.addEventListener("change",()=>syncRegion(premium));
    syncRegion(free||premium);
    $("house-premium-open-top")?.addEventListener("click",()=>{
      const panel=$("house-premium-panel"),content=$("house-premium-content"),toggle=$("house-premium-toggle");
      if(panel&&!panel.hidden&&content){content.hidden=false;if(toggle){toggle.setAttribute("aria-expanded","true");toggle.textContent="Ocultar formulario Premium";}}
    });
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",setup,{once:true});else setup();
  window.addEventListener("itprf-premium-area-restored",setup);
})();
