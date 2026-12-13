/* ITPRF · visibilidad territorial estricta para ITP vivienda */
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
  const shared = new Set([
    "house-premium-base","house-premium-date","house-premium-use","house-premium-region","house-premium-profile"
  ]);
  const sharedByRegion = {
    "house-premium-age":["andalucia","aragon","asturias","baleares","canarias","cantabria","castilla-la-mancha","cataluna","extremadura","galicia","madrid","murcia","rioja","valencia"],
    "house-premium-declared-value":["andalucia","aragon","asturias","baleares","canarias","cantabria","castilla-la-mancha","castilla-leon","cataluna","extremadura","galicia","madrid","murcia","rioja","valencia","ceuta","melilla"],
    "house-premium-price":["andalucia","aragon","asturias","baleares","canarias","cantabria","castilla-la-mancha","castilla-leon","cataluna","extremadura","galicia","madrid","murcia","rioja","valencia","ceuta","melilla"],
    "house-premium-market-value":["andalucia","aragon","asturias","baleares","canarias","cantabria","castilla-la-mancha","castilla-leon","cataluna","extremadura","galicia","madrid","murcia","rioja","valencia","ceuta","melilla"],
    "house-premium-reference":["andalucia","aragon","asturias","baleares","canarias","cantabria","castilla-la-mancha","castilla-leon","cataluna","extremadura","galicia","madrid","murcia","rioja","valencia","ceuta","melilla"],
    "house-premium-eligible-share":["andalucia","aragon","asturias","baleares","canarias","cantabria","castilla-la-mancha","castilla-leon","cataluna","extremadura","galicia","madrid","murcia","rioja","valencia","ceuta","melilla"],
    "house-premium-children":["navarra"],
    "house-premium-first-home":["aragon","baleares","canarias","castilla-la-mancha","murcia","rioja","valencia"],
    "house-premium-mortgage":["castilla-la-mancha"],
    "house-premium-qualified-lender":["castilla-la-mancha"],
    "house-premium-full-ownership":["navarra"],
    "house-premium-residence-commitment":["andalucia","aragon","canarias","castilla-leon","extremadura","galicia","madrid","navarra","rioja"],
    "house-premium-property-value":["andalucia","aragon","asturias","baleares","canarias","castilla-la-mancha","castilla-leon","galicia","madrid","murcia","valencia"],
    "house-premium-appraisal":["castilla-la-mancha"]
  };
  const exactRules = {
    "house-premium-andalucia-municipality-wrap":["andalucia","navarra"],
    "house-premium-small-municipality":["madrid"],
        "house-premium-prior-home-sold":["madrid"],
    "house-premium-no-other-home":["pais-vasco"],
    "house-premium-deed":["galicia","murcia","pais-vasco","valencia"],
    "house-premium-area":["pais-vasco"],"house-premium-type":["pais-vasco"],"house-premium-province":["pais-vasco"],"house-premium-rural-zone":["castilla-la-mancha"],
    "house-premium-plot":["pais-vasco"],"house-premium-homes":["pais-vasco"],
    "house-premium-foral-declaration":["pais-vasco"],
    "house-premium-no-other-home":["pais-vasco"],
    "house-premium-alava-note":["pais-vasco"],
    "house-premium-tax-mode-wrap":["aragon","castilla-leon"],
    "house-premium-catalonia-rural-note":["cataluna"],
    "house-premium-ext-rural-note":["extremadura"],
    "house-premium-navarra-rural-note":["navarra"]
  };
  const profileOptions = {
    andalucia:["none","under35","domesticViolence","terrorism","rural","disability33to65","disability65","familyDisability","family"],
    aragon:["none","family","disability65"],
    asturias:["none","under36","family","singleParent","violence","rural"],
    baleares:["none","family","singleParent","disability33to65","disability65"],
    canarias:["none","family","singleParent","disability65","vpo"],
    cantabria:["none","under40","family","singleParent","disability33to65","disability65","rural"],
    "castilla-la-mancha":["none","family","singleParent","disability65"],
    "castilla-leon":["none","under36","family","disability65","vpo"],
    cataluna:["none","family","singleParent","disability65","vpo"],
    extremadura:["none","family","singleParent","disability65","vpo"],
    galicia:["none","under36","family","singleParent","disability65"],
    madrid:["none","family"],
    murcia:["none","family","disability65"],
    navarra:["none","family"],
    rioja:["none","family","vpo"],
    valencia:["none","family","singleParent","disability65","violence"],
    "pais-vasco":["none","family"],
    ceuta:["none"],
    melilla:["none"]
  };
  const regionNames = [
    ["castilla-la mancha","castilla-la-mancha"],["castilla y león","castilla-leon"],
    ["país vasco","pais-vasco"],["comunitat valenciana","valencia"],
    ["illes balears","baleares"],["principado de asturias","asturias"],
    ["andalucía","andalucia"],["aragón","aragon"],["asturias","asturias"],
    ["baleares","baleares"],["canarias","canarias"],["cantabria","cantabria"],
    ["cataluña","cataluna"],["extremadura","extremadura"],["galicia","galicia"],
    ["madrid","madrid"],["murcia","murcia"],["navarra","navarra"],
    ["la rioja","rioja"]
  ];
  function classify(field,premium) {
    const ids=[...field.querySelectorAll("input[id],select[id],textarea[id]")].map(el=>el.id);
    if(field.id) ids.push(field.id);
    for(const id of ids) {
      if(premium && exactRules[id]) return exactRules[id];
      if(premium && shared.has(id)) return "shared";
      if(premium && sharedByRegion[id]) return sharedByRegion[id];
      for(const [region,p] of Object.entries(prefixes)) {
        if(id.startsWith(p[premium?1:0])) return [region];
      }
    }
    const t=(field.textContent||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
    for(const [word,region] of regionNames) if(t.includes(word.normalize("NFD").replace(/[\u0300-\u036f]/g,""))) return [region];
    return null;
  }
  function filterProfile(region) {
    const select=$("house-premium-profile");
    if(!select) return;
    const allowed=new Set(profileOptions[region]||["none"]);
    [...select.options].forEach(option=>{
      option.hidden=!allowed.has(option.value);
      option.disabled=!allowed.has(option.value);
    });
    if(!allowed.has(select.value)) select.value="none";
  }
  function updateAndaluciaControls(region) {
    const isAndalucia=region==="andalucia";
    const profile=$("house-premium-profile")?.value||"none";
    const ownDisability=["disability33to65","disability65"].includes(profile);
    const familyDisabilityEligible=ownDisability||profile==="familyDisability";
    const familyDisability=$("house-premium-andalucia-family-disability");
    const familyDisabilityProof=$("house-premium-andalucia-family-disability-proof");
    const disabilityProof=$("house-premium-andalucia-disability-proof");
    const stormInput=$("house-premium-andalucia-storm-replacement");
    const storm= isAndalucia && stormInput?.checked===true;
    const eligible=["under35","domesticViolence","terrorism","disability33to65","disability65","familyDisability","family","rural"].includes(profile);
    // Never retain hidden Andalusian declarations after changing profile or territory.
    if(!isAndalucia || !familyDisabilityEligible || (familyDisability && !familyDisability.checked)) {
      if(familyDisability && (!isAndalucia || !familyDisabilityEligible)) familyDisability.checked=false;
      if(familyDisabilityProof) familyDisabilityProof.checked=false;
    }
    if(!isAndalucia || !ownDisability) {
      if(disabilityProof) disabilityProof.checked=false;
    }
    if(!isAndalucia) {
      for(const id of ["house-premium-andalucia-domestic-violence-proof","house-premium-andalucia-terrorism-proof","house-premium-andalucia-family-title","house-premium-andalucia-married-registered","house-premium-andalucia-reseller","house-premium-andalucia-dacion-option"]) {
        const input=$(id); if(input) input.checked=false;
      }
      if(stormInput) stormInput.checked=false;
      const annex=$("house-premium-andalucia-annex-count"); if(annex) annex.value="unknown";
    }
    if(isAndalucia && profile!=="domesticViolence") { const input=$("house-premium-andalucia-domestic-violence-proof"); if(input) input.checked=false; }
    if(isAndalucia && profile!=="terrorism") { const input=$("house-premium-andalucia-terrorism-proof"); if(input) input.checked=false; }
    if(isAndalucia && profile!=="family") { const input=$("house-premium-andalucia-family-title"); if(input) input.checked=false; }
    const set=(id,show)=>{const el=$(id);if(el)el.hidden=!show;};
    set("house-premium-andalucia-benefits",isAndalucia);
    set("house-premium-andalucia-specials",isAndalucia);
    set("house-premium-andalucia-rural-note",isAndalucia&&profile==="rural");
    set("house-premium-andalucia-family-title-wrap",isAndalucia&&profile==="family");
    set("house-premium-andalucia-family-disability-wrap",isAndalucia&&familyDisabilityEligible);
    set("house-premium-andalucia-disability-proof-wrap",isAndalucia&&ownDisability);
    set("house-premium-andalucia-family-disability-proof-wrap",isAndalucia&&familyDisabilityEligible&&familyDisability?.checked===true);
    set("house-premium-andalucia-domestic-violence-proof-wrap",isAndalucia&&profile==="domesticViolence");
    set("house-premium-andalucia-terrorism-proof-wrap",isAndalucia&&profile==="terrorism");
    set("house-premium-andalucia-married-wrap",isAndalucia&&eligible&&Number($("house-premium-eligible-share")?.value||100)<100);
    set("house-premium-andalucia-municipality-wrap",isAndalucia&&(profile==="rural"||storm));
    set("house-premium-andalucia-storm-note",isAndalucia&&storm);
    set("house-premium-andalucia-storm-wrap",isAndalucia);
    set("house-premium-andalucia-reseller-wrap",isAndalucia);
    set("house-premium-andalucia-annex-count-wrap",isAndalucia&&$("house-premium-use")?.value==="habitual");
    set("house-premium-andalucia-dacion-wrap",isAndalucia);
    const residenceField=$("house-premium-residence-commitment")?.closest(".house-field");
    if(residenceField) residenceField.hidden=!(isAndalucia&&$("house-premium-use")?.value==="habitual");
    const residenceLabel=residenceField?.querySelector("label");
    if(residenceLabel?.lastChild?.nodeType===3) residenceLabel.lastChild.textContent=isAndalucia?" Andalucía: ocuparé la vivienda de forma efectiva y permanente en un máximo de 12 meses y la mantendré como residencia habitual durante al menos 3 años, salvo excepciones legales.":" Me comprometo a ocupar la vivienda como residencia habitual dentro del plazo legal y mantenerla durante el periodo exigido.";
    const ageField=$("house-premium-age")?.closest(".house-field");
    if(ageField&&isAndalucia) ageField.hidden=profile!=="under35";
  }
  function updateAragonControls(region) {
    const isAragon=region==="aragon";
    const profile=$("house-premium-profile")?.value||"none";
    const family=profile==="family";
    const disability=profile==="disability65"||$("house-premium-aragon-disability-eligible")?.checked===true;
    const age=Number($("house-premium-age")?.value||0);
    const vawg=$("house-premium-aragon-vawg")?.checked===true;
    const set=(id,show)=>{const field=$(id)?.closest(".house-field");if(field)field.hidden=!(isAragon&&show);};
    [
      "house-premium-aragon-family-share","house-premium-aragon-complex-buyers","house-premium-aragon-family-title",
      "house-premium-aragon-rural-special","house-premium-aragon-family-income",
      "house-premium-aragon-family-extra","house-premium-aragon-family-first-home",
      "house-premium-aragon-prior-home-sold","house-premium-aragon-prior-home-sale-date","house-premium-aragon-new-useful-area",
      "house-premium-aragon-prior-surface","house-premium-aragon-adjacent-union"
    ].forEach(id=>set(id,family));
    set("house-premium-aragon-disability-eligible",profile!=="disability65");
    set("house-premium-aragon-disability-share",disability);
    set("house-premium-aragon-disability-proof",disability);
    set("house-premium-aragon-under35-share",age>0&&age<35);
    set("house-premium-aragon-prior-home-sale-date",family&&$("house-premium-aragon-prior-home-sold")?.checked===true);
    set("house-premium-aragon-vawg-share",vawg);
    set("house-premium-aragon-dacion-option",true);
    set("house-premium-aragon-business-3percent",true);
  }
  function buildBenefitsStep() {
    const grid=$("house-premium-content")?.querySelector(".house-grid");
    if(!grid || grid.querySelector(":scope > .house-benefit-step")) return;
    const fields=[...grid.querySelectorAll(":scope > .house-field")];
    const regionField=fields.find(field=>field.querySelector("#house-premium-region"));
    if(!regionField) return;
    const step=document.createElement("details");
    step.className="house-benefit-step";
    step.id="house-premium-benefits-step";
    const summary=document.createElement("summary");
    summary.textContent="Paso 3 · Seleccionar beneficios y reducciones fiscales";
    const intro=document.createElement("p");
    intro.textContent="Abre este apartado para indicar si quieres comprobar algún beneficio fiscal. Primero selecciona tu circunstancia; después aparecerán únicamente las preguntas y acreditaciones correspondientes al territorio elegido. Si no te corresponde ningún beneficio, puedes dejarlo cerrado y continuar con el cálculo general.";
    const inner=document.createElement("div");
    inner.className="house-grid";
    step.append(summary,intro,inner);
    regionField.after(step);
    const start=fields.indexOf(regionField)+1;
    fields.slice(start).forEach(field=>inner.appendChild(field));
  }
  function applyRegion(region,premium) {
    const root=$(premium?"house-premium-content":"house-reduced");
    const grid=root?.querySelector(".house-grid");
    if(!grid) return;
    grid.querySelectorAll(".house-field").forEach(field=>{
      const ids=[...field.querySelectorAll("input[id],select[id],textarea[id]")].map(el=>el.id);
      if(premium&&ids.some(id=>id==="house-premium-use")){field.hidden=true;return;}
      if(premium&&["aragon","castilla-leon"].includes(region)&&field.id==="house-premium-tax-mode-wrap"){field.hidden=false;return;}
      if(premium&&["aragon","castilla-leon"].includes(region)&&field.id==="house-premium-vat-first-delivery-wrap"){const mode=$("house-premium-tax-mode")?.value||"tpo";field.hidden=mode!=="ajd";return;}
      if(premium&&region==="castilla-leon"){
        const profile=$("house-premium-profile")?.value||"none";
        const mode=$("house-premium-tax-mode")?.value||"tpo";
        const dynamic={
          "house-premium-cyl-buyer-first-home-wrap":true,
          "house-premium-cyl-family-extra-wrap":profile==="family",
          "house-premium-cyl-family-title-wrap":profile==="family",
          "house-premium-cyl-disability-proof-wrap":profile==="disability65",
          "house-premium-cyl-vpo-certificate-wrap":profile==="vpo",
          "house-premium-cyl-prior-home-owned-wrap":["family","disability65"].includes(profile),
          "house-premium-cyl-prior-home-sold-wrap":["family","disability65"].includes(profile)&&$("house-premium-cyl-prior-home-owned")?.checked===true,
          "house-premium-cyl-prior-home-sale-date-wrap":["family","disability65"].includes(profile)&&$("house-premium-cyl-prior-home-owned")?.checked===true,
          "house-premium-cyl-all-buyers-eligible-wrap":["family","disability65","vpo"].includes(profile),
          "house-premium-cyl-vpo-not-exempt-wrap":mode==="ajd"&&profile==="vpo",
          "house-premium-cyl-vpo-tpo-not-exempt-wrap":mode!=="ajd"&&profile==="vpo",
          "house-premium-cyl-vpo-exempt-proof-wrap":mode==="ajd"&&profile==="vpo",
          "house-premium-cyl-vat-waiver-wrap":mode==="ajd"
        };
        if(Object.prototype.hasOwnProperty.call(dynamic,field.id)){field.hidden=!dynamic[field.id];return;}
      }
      const group=classify(field,premium);
      if(group==="shared") field.hidden=false;
      else if(Array.isArray(group)) field.hidden=!group.includes(region);
      else field.hidden=true; // unknown fields fail closed instead of leaking another territory's question
    });
    if(!premium) {
      const profile=$("house-profile")?.closest(".house-field");
      if(profile) profile.hidden=!(["andalucia","asturias","cantabria","pais-vasco"].includes(region));
    }
  }
  function syncRegion(source) {
    const free=$("house-region"), premium=$("house-premium-region");
    const region=source?.value||free?.value||premium?.value||"andalucia";
    if(free&&free.value!==region) free.value=region;
    if(premium&&premium.value!==region) premium.value=region;
    applyRegion(region,false);
    applyRegion(region,true);
    filterProfile(region);
    updateAndaluciaControls(region);
    updateAragonControls(region);
  }
  function setup() {
    buildBenefitsStep();
    const free=$("house-region"), premium=$("house-premium-region");
    free?.addEventListener("change",()=>syncRegion(free));
    premium?.addEventListener("change",()=>syncRegion(premium));
    $("house-premium-profile")?.addEventListener("change",()=>{const region=$("house-premium-region")?.value||"andalucia";updateAndaluciaControls(region);updateAragonControls(region);});
    $("house-premium-age")?.addEventListener("input",()=>updateAragonControls($("house-premium-region")?.value||"andalucia"));
    $("house-premium-aragon-vawg")?.addEventListener("change",()=>updateAragonControls($("house-premium-region")?.value||"andalucia"));
    $("house-premium-aragon-disability-eligible")?.addEventListener("change",()=>updateAragonControls($("house-premium-region")?.value||"andalucia"));
    $("house-premium-aragon-prior-home-sold")?.addEventListener("change",()=>updateAragonControls($("house-premium-region")?.value||"andalucia"));
    $("house-premium-andalucia-storm-replacement")?.addEventListener("change",()=>updateAndaluciaControls($("house-premium-region")?.value||"andalucia"));
    $("house-premium-andalucia-family-disability")?.addEventListener("change",()=>updateAndaluciaControls($("house-premium-region")?.value||"andalucia"));
    $("house-premium-eligible-share")?.addEventListener("input",()=>updateAndaluciaControls($("house-premium-region")?.value||"andalucia"));
    $("house-use")?.addEventListener("change",()=>{const premiumUse=$("house-premium-use");if(premiumUse)premiumUse.value=$("house-use").value;updateAndaluciaControls($("house-premium-region")?.value||"andalucia");});
    const basicUse=$("house-use"),premiumUse=$("house-premium-use");if(basicUse&&premiumUse)premiumUse.value=basicUse.value;
    syncRegion(free||premium);
    $("house-premium-open-top")?.addEventListener("click",()=>{
      const panel=$("house-premium-panel"),content=$("house-premium-content"),toggle=$("house-premium-toggle");
      if(panel&&!panel.hidden&&content){content.hidden=false;if(toggle){toggle.setAttribute("aria-expanded","true");toggle.textContent="Ocultar formulario Premium";}}
    });
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",setup,{once:true});
  else setup();
  window.addEventListener("itprf-premium-area-restored",setup);
})();