/* ITPRF · campos territoriales progresivos para la calculadora de vivienda */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const prefixes = {
    andalucia:["house-andalucia-","house-premium-andalucia-"],
    aragon:["house-aragon-","house-premium-aragon-"],
    asturias:["house-asturias-","house-premium-asturias-"],
    baleares:["house-balearic-","house-premium-balearic-"],
    canarias:["house-canarias-","house-premium-canarias-"],
    cantabria:["house-cantabria-","house-premium-cantabria-"],
    "castilla-la-mancha":["house-clm-","house-premium-clm-"],
    "castilla-leon":["house-cyl-","house-premium-cyl-"],
    cataluna:["house-catalonia-","house-premium-catalonia-"],
    extremadura:["house-ext-","house-premium-ext-"],
    galicia:["house-galicia-","house-premium-galicia-"],
    madrid:["house-madrid-","house-premium-madrid-"],
    murcia:["house-murcia-","house-premium-murcia-"],
    navarra:["house-navarra-","house-premium-navarra-"],
    rioja:["house-rioja-","house-premium-rioja-"],
    valencia:["house-valencia-","house-premium-valencia-"],
    "pais-vasco":["house-foral-","house-premium-foral-"]
  };
  const sharedPremium = new Set([
    "house-premium-age","house-premium-children","house-premium-first-home",
    "house-premium-mortgage","house-premium-qualified-lender",
    "house-premium-property-value","house-premium-reference",
    "house-premium-appraisal","house-premium-full-ownership",
    "house-premium-residence-commitment"
  ]);
  const territoryWords = [
    ["Andalucía","andalucia"],["Aragón","aragon"],["Asturias","asturias"],
    ["Baleares","baleares"],["Canarias","canarias"],["Cantabria","cantabria"],
    ["Castilla-La Mancha","castilla-la-mancha"],["Castilla y León","castilla-leon"],
    ["Cataluña","cataluna"],["Extremadura","extremadura"],["Galicia","galicia"],
    ["Madrid","madrid"],["Murcia","murcia"],["Navarra","navarra"],
    ["La Rioja","rioja"],["Comunitat Valenciana","valencia"],["País Vasco","pais-vasco"]
  ];
  function classify(field, premium) {
    const ids=[...field.querySelectorAll("input[id],select[id],textarea[id]")].map(el=>el.id);
    if(premium && ids.some(id=>sharedPremium.has(id))) return "shared";
    for(const [region,p] of Object.entries(prefixes)) {
      if(ids.some(id=>id.startsWith(p[premium?1:0]))) return region;
    }
    const explicit = premium
      ? ["house-premium-province","house-premium-area","house-premium-type","house-premium-plot","house-premium-homes","house-premium-foral-declaration","house-premium-no-other-home","house-premium-deed"]
      : ["house-province","house-type","house-area","house-plot","house-homes-count","house-foral-general-declaration","house-no-other-home","house-deed-declaration","house-useful-area","house-foral-family-title","house-foral-prior-home-sold"];
    if(ids.some(id=>explicit.includes(id))) return "pais-vasco";
    if(premium && ids.includes("house-premium-rural-zone")) return "castilla-la-mancha";
    if(premium && ids.includes("house-premium-prior-home-sold")) return "madrid";
    const text=(field.textContent||"").trim().toLocaleLowerCase("es");
    for(const [word,region] of territoryWords) if(text.startsWith(word.toLocaleLowerCase("es"))) return region;
    return null;
  }
  function applyRegion(region,premium) {
    const root=$(premium?"house-premium-content":"house-reduced");
    const grid=root?.querySelector(".house-grid");
    if(!grid) return;
    grid.querySelectorAll(":scope > .house-field").forEach(field=>{
      const group=classify(field,premium);
      if(group) field.hidden=group!=="shared" && group!==region;
    });
    if(!premium) {
      const profile=$("house-profile")?.closest(".house-field");
      if(profile) profile.hidden=!["andalucia","asturias","cantabria","pais-vasco"].includes(region);
    }
  }
  function syncRegion(source) {
    const free=$("house-region"), premium=$("house-premium-region");
    const region=source?.value || free?.value || premium?.value || "andalucia";
    if(free && free.value!==region) free.value=region;
    if(premium && premium.value!==region) premium.value=region;
    applyRegion(region,false);
    applyRegion(region,true);
  }
  function setup() {
    const free=$("house-region"), premium=$("house-premium-region");
    free?.addEventListener("change",()=>syncRegion(free));
    premium?.addEventListener("change",()=>syncRegion(premium));
    syncRegion(free||premium);
    $("house-premium-open-top")?.addEventListener("click",()=>{
      const panel=$("house-premium-panel"),content=$("house-premium-content"),toggle=$("house-premium-toggle");
      if(panel && !panel.hidden && content) {
        content.hidden=false;
        if(toggle) { toggle.setAttribute("aria-expanded","true"); toggle.textContent="Ocultar formulario Premium"; }
      }
    });
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",setup,{once:true});
  else setup();
  window.addEventListener("itprf-premium-area-restored",setup);
})();