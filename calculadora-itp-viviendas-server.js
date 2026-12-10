const initHousingPremium = () => {
  "use strict";
  const $ = id => document.getElementById(id);
  const parseEuro = value => { const raw=String(value??"").trim().replace(/[€\s]/g,""); if(!raw)return 0; let normalized=raw; if(raw.includes(",")){normalized=raw.replace(/\./g,"").replace(",",".");} else if(/^\d{1,3}(?:\.\d{3})+$/.test(raw)){normalized=raw.replace(/\./g,"");} const n=Number(normalized); return Number.isFinite(n)?n:NaN; };
  const premiumAccrualDate=$("house-premium-date");
  if(premiumAccrualDate&&!premiumAccrualDate.value){const now=new Date();premiumAccrualDate.value=[now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");premiumAccrualDate.dataset.itprfDocumentUntouched="true";}
  const panel = $("house-premium-panel");
  const content = $("house-premium-content");
  const toggle = $("house-premium-toggle");
  const openTop = $("house-premium-open-top");
  const openPanel = () => {
    if (content) {
      content.hidden = false;
      if (toggle) { toggle.setAttribute("aria-expanded", "true"); toggle.textContent = "Ocultar formulario Premium"; }
    }
    panel?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  if (openTop) openTop.onclick = openPanel;
  if (toggle) toggle.onclick = () => {
    if (!content) return;
    content.hidden = !content.hidden;
    toggle.setAttribute("aria-expanded", String(!content.hidden));
    toggle.textContent = content.hidden ? "Desplegar formulario y cálculo Premium" : "Ocultar formulario Premium";
    if (!content.hidden) content.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };
  const baseInput = $("house-premium-base");
  const regionInput = $("house-premium-region");
  let wasCanarias = regionInput?.value === "canarias";
  const refreshCanariasFields = () => {
    const isCanarias = regionInput?.value === "canarias";
    if (wasCanarias && !isCanarias) {
      for (const id of ["house-premium-canarias-tpo-confirmed","house-premium-canarias-property-scope-confirmed","house-premium-canarias-la-palma-property","house-premium-canarias-la-palma-affected-buyer","house-premium-canarias-la-palma-zero-requirements","house-premium-canarias-all-buyers","house-premium-canarias-no-home","house-premium-canarias-prior-home-sold","house-premium-canarias-minimum-family","house-premium-canarias-income","house-premium-canarias-art35-general-income","house-premium-canarias-savings-income","house-premium-canarias-bonus-age","house-premium-canarias-first-home","house-premium-canarias-family-extra","house-premium-canarias-family-title","house-premium-canarias-vpo-certificate","house-premium-canarias-vawg","house-premium-canarias-no-other-property","house-premium-canarias-auction","house-premium-canarias-option-purchase","house-premium-canarias-35bis","house-premium-canarias-disability-proof","house-premium-canarias-single-parent-title"]) {
        const field = $(id);
        if (!field) continue;
        if (field.type === "checkbox") field.checked = false;
        else field.value = "";
      }
    }
    wasCanarias = isCanarias;
    const result = $("house-result");
    if (result) result.hidden = true;
    const fields = $("house-premium-canarias-fields");
    if (fields) fields.hidden = !isCanarias;
    const ageWrap = $("house-premium-age-wrap");
    if (ageWrap) ageWrap.hidden = regionInput?.value === "canarias";
    const firstHomeWrap = $("house-premium-first-home-wrap");
    if (firstHomeWrap) firstHomeWrap.hidden = regionInput?.value === "canarias";
  };
  regionInput?.addEventListener("change", refreshCanariasFields);
  for (const id of ["house-premium-canarias-tpo-confirmed","house-premium-canarias-property-scope-confirmed","house-premium-canarias-la-palma-property","house-premium-canarias-la-palma-affected-buyer","house-premium-canarias-la-palma-zero-requirements","house-premium-canarias-all-buyers","house-premium-canarias-no-home","house-premium-canarias-prior-home-sold","house-premium-canarias-minimum-family","house-premium-canarias-income","house-premium-canarias-art35-general-income","house-premium-canarias-savings-income","house-premium-canarias-bonus-age","house-premium-canarias-first-home","house-premium-canarias-family-extra","house-premium-canarias-family-title","house-premium-canarias-vpo-certificate","house-premium-canarias-vawg","house-premium-canarias-no-other-property","house-premium-canarias-auction","house-premium-canarias-option-purchase","house-premium-canarias-35bis","house-premium-canarias-disability-proof","house-premium-canarias-single-parent-title"]) {
    const field = $(id);
    field?.addEventListener("input", () => { const result = $("house-result"); if (result) result.hidden = true; });
    field?.addEventListener("change", () => { const result = $("house-result"); if (result) result.hidden = true; });
  }
  refreshCanariasFields();
  const refreshAndaluciaFields=()=>{const show=regionInput?.value==="andalucia";for(const id of ["house-premium-andalucia-rural-note","house-premium-andalucia-storm-wrap","house-premium-andalucia-married-wrap","house-premium-andalucia-family-disability-wrap","house-premium-andalucia-storm-note","house-premium-andalucia-disability-proof-wrap","house-premium-andalucia-family-disability-proof-wrap","house-premium-andalucia-domestic-violence-proof-wrap","house-premium-andalucia-terrorism-proof-wrap"]){const field=$(id);if(field)field.hidden=!show;}const familyTitle=$( "house-premium-andalucia-family-title-wrap");if(familyTitle)familyTitle.hidden=!(show&&$("house-premium-profile")?.value==="family");const profile=$("house-premium-profile")?.value;const own=["disability33to65","disability65"].includes(profile);const fam=profile==="familyDisability"||own;const set=(id,visible)=>{const el=$(id);if(el)el.hidden=!visible;};set("house-premium-andalucia-disability-proof-wrap",show&&own);set("house-premium-andalucia-family-disability-proof-wrap",show&&fam&&$("house-premium-andalucia-family-disability")?.checked===true);set("house-premium-andalucia-domestic-violence-proof-wrap",show&&profile==="domesticViolence");set("house-premium-andalucia-terrorism-proof-wrap",show&&profile==="terrorism");};
  regionInput?.addEventListener("change",refreshAndaluciaFields);
  $("house-premium-profile")?.addEventListener("change",refreshAndaluciaFields);
  $("house-premium-andalucia-family-disability")?.addEventListener("change",refreshAndaluciaFields);
  refreshAndaluciaFields();
  const declaredInput = $("house-premium-declared-value");
  const priceInput = $("house-premium-price");
  const marketInput = $("house-premium-market-value");
  const referenceInput = $("house-premium-reference");
  const baseHelp = $("house-premium-base-help");
  const isForal = () => ["navarra", "pais-vasco"].includes(regionInput?.value);
  const refreshTaxBase = () => {
    if (!baseInput) return;
    if (isForal()) {
      baseInput.readOnly = false;
      if (baseHelp) baseHelp.textContent = "Territorio foral: introduce la base conforme a la normativa de Navarra o del territorio histórico correspondiente. No se aplica automáticamente la regla común del valor de referencia.";
      return;
    }
    const declared = parseEuro(declaredInput?.value);
    const price = parseEuro(priceInput?.value);
    const reference = parseEuro(referenceInput?.value);
    const market = parseEuro(marketInput?.value);
    const candidates = reference > 0 ? [reference, declared, price] : [declared, price, market];
    const valid = candidates.filter(v => Number.isFinite(v) && v > 0);
    baseInput.readOnly = true;
    baseInput.value = valid.length ? Math.max(...valid).toFixed(2) : "";
    if (baseHelp) baseHelp.textContent = reference > 0
      ? "Base provisional automática: mayor entre valor de referencia, valor declarado y precio pactado."
      : "Sin valor de referencia: base provisional automática, mayor entre valor declarado, precio pactado y valor de mercado. Debes introducir los datos disponibles y comprobar el valor de mercado.";
  };
  [regionInput, declaredInput, priceInput, marketInput, referenceInput].forEach(el => el?.addEventListener("input", refreshTaxBase));
  regionInput?.addEventListener("change", refreshTaxBase);
  refreshTaxBase();
  const button = $("house-premium-calc");
  if (!button) return;
  const money = value => new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(Number(value) || 0);
  button.disabled = !window.ITPRF_AUTH_INITIALIZED;
  button.textContent = window.ITPRF_AUTH_INITIALIZED ? "Calcular en servidor" : "Preparando acceso seguro…";
  window.addEventListener("itprf-auth-initialized", () => { button.disabled = false; button.textContent = "Calcular en servidor"; }, { once: true });
  button.onclick = async event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    const baseInput = $("house-premium-base");
    if (!baseInput.checkValidity() || Number(baseInput.value) <= 0) { baseInput.reportValidity(); return; }
    button.disabled = true;
    button.textContent = "Verificando y calculando…";
    const resultPanel = $("house-result");
    resultPanel.hidden = false;
    resultPanel.removeAttribute("hidden");
    resultPanel.style.display = "block";
    $("house-total").textContent = "—";
    $("house-detail").textContent = "El servidor está verificando tu acceso Premium.";
    try {
      const client = window.supabaseClient || (typeof supabaseClient !== "undefined" ? supabaseClient : null);
      if (!client) throw new Error("No se ha podido inicializar Supabase. Recarga la página; si continúa, contacta con soporte.");
      const { data, error } = await client.auth.getSession();
      const token = data?.session?.access_token;
      if (error || !token) throw new Error("Inicia sesión con tu cuenta Premium.");
      const response = await fetch(SUPABASE_URL + "/functions/v1/premium-itp-housing-calculate", {
        method: "POST", mode: "cors", credentials: "omit", cache: "no-store",
        headers: { "Content-Type": "application/json", "apikey": SUPABASE_PUBLISHABLE_KEY, "Authorization": "Bearer " + token },
        body: JSON.stringify({ base: Number(baseInput.value), eligibleBuyerShare: Number($("house-premium-eligible-share").value || 0), declaredValue: parseEuro($("house-premium-declared-value").value), agreedPrice: parseEuro($("house-premium-price").value), marketValue: parseEuro($("house-premium-market-value").value), use: $("house-premium-use").value, profile: $("house-premium-profile").value, andaluciaFamilyDisability: $("house-premium-andalucia-family-disability").checked === true, andaluciaDisabilityProof: $("house-premium-andalucia-disability-proof").checked === true, andaluciaFamilyDisabilityProof: $("house-premium-andalucia-family-disability-proof").checked === true, andaluciaDomesticViolenceProof: $("house-premium-andalucia-domestic-violence-proof").checked === true, andaluciaTerrorismProof: $("house-premium-andalucia-terrorism-proof").checked === true, andaluciaFamilyNumerosaTitle: $("house-premium-andalucia-family-title").checked === true, andaluciaMarriedOrRegistered: $("house-premium-andalucia-married-registered").checked === true, andaluciaStormReplacement: $("house-premium-andalucia-storm-replacement").checked === true, andaluciaReseller: $("house-premium-andalucia-reseller").checked === true, andaluciaAnnexCount: $("house-premium-andalucia-annex-count").value || "unknown", andaluciaDacionOption: $("house-premium-andalucia-dacion-option").checked === true, municipality: $("house-premium-municipality").value.trim(), region: $("house-premium-region").value || "andalucia", province: $("house-premium-province").value || "", area: Number($("house-premium-area").value || 0), houseType: $("house-premium-type").value || "piso", plot: Number($("house-premium-plot").value || 0), homesCount: $("house-premium-homes").value ?? "", foralGeneralDeclaration: $("house-premium-foral-declaration").checked === true, usefulArea: Number($("house-useful-area").value || 0), foralFamilyTitle: $("house-foral-family-title").checked === true, foralPriorHomeSold: $("house-foral-prior-home-sold").checked === true, noOtherHome: $("house-premium-no-other-home").checked === true, deedDeclaration: $("house-premium-deed").checked === true, age: Number($("house-premium-age").value || 0), children: Number($("house-premium-children").value || 0), firstHome: $("house-premium-first-home").checked === true, mortgagePercent: Number($("house-premium-mortgage").value || 0), qualifiedLender: $("house-premium-qualified-lender").checked === true, propertyValue: parseEuro($("house-premium-property-value").value), referenceValue: parseEuro($("house-premium-reference").value), appraisalValue: parseEuro($("house-premium-appraisal").value), ruralZone: $("house-premium-rural-zone").value || "", navarraNoOtherHome: $("house-premium-navarra-no-home").checked === true, navarraRural: $("house-premium-navarra-rural").checked === true, fullOwnership: $("house-premium-full-ownership").checked === true, priorHomeSold: $("house-premium-prior-home-sold").checked === true, madridFamilyTitle: $("house-premium-madrid-family-title").checked === true, madridPriorHomeOwned: $("house-premium-madrid-prior-home-owned").checked === true, smallMunicipality: $("house-premium-small-municipality").checked === true, residenceCommitment: $("house-premium-residence-commitment").checked === true, asturiasOccupation: $("house-premium-asturias-occupation").checked === true, asturiasAllBuyers: $("house-premium-asturias-all-buyers").checked === true, asturiasFamilyTitle: $("house-premium-asturias-family-title").checked === true, asturiasSingleParentTitle: $("house-premium-asturias-single-parent-title").checked === true, asturiasVawgProof: $("house-premium-asturias-vawg-proof").checked === true, asturiasRuralListed: $("house-premium-asturias-rural-listed").checked === true, asturiasLargeHolder: $("house-premium-asturias-large-holder").checked === true, asturiasTouristBuilding: $("house-premium-asturias-tourist-building").checked === true, allBuyersUnder36: $("house-premium-all-buyers-under36").checked === true, cylIncome: Number($("house-premium-cyl-income").value || -1), cylFamilyExtra: Number($("house-premium-cyl-family-extra").value || 0), cylFamilyTitle: $("house-premium-cyl-family-title").checked === true, cylDisabilityProof: $("house-premium-cyl-disability-proof").checked === true, cylPriorHomeOwned: $("house-premium-cyl-prior-home-owned").checked === true, cylPriorHomeSold: $("house-premium-cyl-prior-home-sold").checked === true, cylRuralEligible: $("house-premium-cyl-rural-eligible").checked === true, cataloniaIncome: Number($("house-premium-catalonia-income").value || -1), cataloniaExtraChildren: Number($("house-premium-catalonia-extra-children").value || 0), cataloniaFamilyTitle: $("house-premium-catalonia-family-title").checked === true, cataloniaSingleParent: $("house-premium-catalonia-single-parent").checked === true, cataloniaAllBuyers: $("house-premium-catalonia-all-buyers").checked === true, cataloniaVawgChange: $("house-premium-catalonia-vawg-change").checked === true, cataloniaLargeHolder: $("house-premium-catalonia-large-holder").checked === true, cataloniaWholeBuilding: $("house-premium-catalonia-whole-building").checked === true, cataloniaRuralType: $("house-premium-catalonia-rural-type").value || "", cataloniaRuralFamily: $("house-premium-catalonia-rural-family").checked === true, extremaduraIncome: Number($("house-premium-ext-income").value || -1), extremaduraFamilyTitle: $("house-premium-ext-family-title").checked === true, extremaduraSingleParent: $("house-premium-ext-single-parent").checked === true, extremaduraAllBuyers: $("house-premium-ext-all-buyers").checked === true, extremaduraJoint: $("house-premium-ext-joint").checked === true, extremaduraSpousePartner: $("house-premium-ext-spouse-partner").checked === true, extremaduraTraceablePayment: $("house-premium-ext-traceable-payment").checked === true, extremaduraRural: $("house-premium-ext-rural").checked === true, aragonVawg: $("house-premium-aragon-vawg").checked === true, aragonVawgShare: Number($("house-premium-aragon-vawg-share").value || 0), aragonDisabilityEligible: $("house-premium-aragon-disability-eligible").checked === true, aragonDisabilityProof: $("house-premium-aragon-disability-proof").checked === true, aragonDisabilityShare: Number($("house-premium-aragon-disability-share").value || 0), aragonUnder35Share: Number($("house-premium-aragon-under35-share").value || 0), aragonFamilyTitle: $("house-premium-aragon-family-title").checked === true, aragonFamilyShare: Number($("house-premium-aragon-family-share").value || 0), aragonFamilyComplexBuyers: $("house-premium-aragon-complex-buyers").checked === true, aragonFamilyFirstHome: $("house-premium-aragon-family-first-home").checked === true, aragonRuralSpecial: $("house-premium-aragon-rural-special").checked === true, aragonComplexAnnexes: $("house-premium-aragon-complex-annexes")?.checked === true, aragonFamilyIncome: $("house-premium-aragon-family-income").value === "" ? -1 : Number($("house-premium-aragon-family-income").value), aragonFamilyExtra: Number($("house-premium-aragon-family-extra").value || 0), aragonPriorHomeSold: $("house-premium-aragon-prior-home-sold").checked === true, aragonPriorHomeSaleDate: $("house-premium-aragon-prior-home-sale-date").value || "", aragonNewUsefulArea: Number($("house-premium-aragon-new-useful-area").value || 0), aragonPriorSurface: Number($("house-premium-aragon-prior-surface").value || 0), aragonAdjacentUnion: $("house-premium-aragon-adjacent-union").checked === true, aragonDacionOption: $("house-premium-aragon-dacion-option").checked === true, aragonBusiness3Percent: $("house-premium-aragon-business-3percent").checked === true, aragonBusinessStart: $("house-premium-aragon-business-start").checked === true, aragonVpoAssignment: $("house-premium-aragon-vpo-assignment").checked === true, balearicAllBuyers: $("house-premium-balearic-all-buyers").checked === true,   murciaAllBuyers: $("house-premium-murcia-all-buyers").checked === true, riojaAllBuyers: $("house-premium-rioja-all-buyers").checked === true, valenciaIncome: Number($("house-premium-valencia-income").value || -1), valenciaJoint: $("house-premium-valencia-joint").checked === true, valenciaFamilySpecial: $("house-premium-valencia-family-special").checked === true, valenciaVawg: $("house-premium-valencia-vawg").checked === true, valenciaFamilyProof: $("house-premium-valencia-family-proof").checked === true, valenciaAllBuyers: $("house-premium-valencia-all-buyers").checked === true, canariasTpoConfirmed: $("house-premium-canarias-tpo-confirmed")?.checked === true, canariasPropertyScopeConfirmed: $("house-premium-canarias-property-scope-confirmed")?.checked === true, canariasLaPalmaProperty: $("house-premium-canarias-la-palma-property")?.checked === true, canariasLaPalmaAffectedBuyer: $("house-premium-canarias-la-palma-affected-buyer")?.checked === true, canariasLaPalmaZeroRequirements: $("house-premium-canarias-la-palma-zero-requirements")?.checked === true, canariasAllBuyers: $("house-premium-canarias-all-buyers").checked === true, canariasNoHome: $("house-premium-canarias-no-home").checked === true, canariasPriorHomeSold: $("house-premium-canarias-prior-home-sold").checked === true, canariasMinimumFamily: Number($("house-premium-canarias-minimum-family").value || 0), canariasIncome: Number($("house-premium-canarias-income").value || -1), canariasArt35GeneralIncome: Number($("house-premium-canarias-art35-general-income").value || -1), canariasSavingsIncome: Number($("house-premium-canarias-savings-income").value || -1), canariasBonusAge: $("house-premium-canarias-bonus-age").value === "" ? -1 : Number($("house-premium-canarias-bonus-age").value), canariasFirstHome: $("house-premium-canarias-first-home").checked === true, canariasFamilyExtra: Number($("house-premium-canarias-family-extra").value || 0), canariasFamilyTitle: $("house-premium-canarias-family-title").checked === true, canariasVpoCertificate: $("house-premium-canarias-vpo-certificate").checked === true, canariasVawg: $("house-premium-canarias-vawg").checked === true, canariasNoOtherProperty: $("house-premium-canarias-no-other-property").checked === true, canariasAuction: $("house-premium-canarias-auction").checked === true, canariasOptionPurchase: $("house-premium-canarias-option-purchase").checked === true, canarias35bis: $("house-premium-canarias-35bis").checked === true, canariasDisabilityProof: $("house-premium-canarias-disability-proof").checked === true, canariasSingleParentTitle: $("house-premium-canarias-single-parent-title").checked === true, balearicIsland: $("house-premium-balearic-island").value || "", balearicIncome: Number($("house-premium-balearic-income").value || -1), balearicJoint: $("house-premium-balearic-joint").checked === true, balearicResident: $("house-premium-balearic-resident").checked === true, balearicNoHome: $("house-premium-balearic-no-home").checked === true, balearicMortgage: parseEuro($("house-premium-balearic-mortgage").value), balearicOwnership: Number($("house-premium-balearic-ownership").value || 0), balearicDependentDisability: $("house-premium-balearic-dependent-disability").checked === true, balearicFamilyProof: $("house-premium-balearic-family-proof").checked === true, balearicFamilySpecial: $("house-premium-balearic-family-special").checked === true, balearicVpl: $("house-premium-balearic-vpl").checked === true, balearicNoVatWaiver: $("house-premium-balearic-no-vat-waiver").checked === true, balearicParcbit: $("house-premium-balearic-parcbit").checked === true, balearicAgriculturalRural: $("house-premium-balearic-agricultural-rural").checked === true, balearicAgriculturalFarmer: $("house-premium-balearic-agricultural-farmer").checked === true, balearicAgriculturalAssigned: $("house-premium-balearic-agricultural-assigned").checked === true, balearicAgriculturalIncome: $("house-premium-balearic-agricultural-income").checked === true, balearicAgriculturalMaintenance: $("house-premium-balearic-agricultural-maintenance").checked === true, balearicAgriculturalHomeArea: parseEuro($("house-premium-balearic-agricultural-home-area").value), murciaGeneral: Number($("house-premium-murcia-general").value || -1), murciaSavings: Number($("house-premium-murcia-savings").value || -1), galiciaPatrimony: Number($("house-premium-galicia-patrimony").value || -1), galiciaMembers: Number($("house-premium-galicia-members").value || 1),  galiciaFamilyExtra: Number($("house-premium-galicia-family-extra").value || 0),  galiciaFamilyTitle: $("house-premium-galicia-family-title").checked === true, galiciaSingleParentRegistered: $("house-premium-galicia-single-parent-registered").checked === true, galiciaVawg: $("house-premium-galicia-vawg").checked === true, galiciaRuralParish: $("house-premium-galicia-rural-parish").checked === true, cantabriaAllBuyers: $("house-premium-cantabria-all-buyers").checked === true, cantabriaFamilyTitle: $("house-premium-cantabria-family-title").checked === true, cantabriaSingleParentTitle: $("house-premium-cantabria-single-parent-title").checked === true, cantabriaRuralListed: $("house-premium-cantabria-rural-listed").checked === true, cantabriaDisability33Proof: $("house-premium-cantabria-disability-33-proof").checked === true, cantabriaDisability65Proof: $("house-premium-cantabria-disability-65-proof").checked === true, cantabriaRehabPrice: Number($("house-premium-cantabria-rehab-price").value || 0), cantabriaRehabCost: Number($("house-premium-cantabria-rehab-cost").value || 0), cantabriaRehabDeclared: $("house-premium-cantabria-rehab-declared").checked === true, cantabriaRehabQualifying: $("house-premium-cantabria-rehab-qualifying").checked === true, cantabriaRehabProfessional: $("house-premium-cantabria-rehab-professional").checked === true, cantabriaRehabPaid: $("house-premium-cantabria-rehab-paid").checked === true, cantabriaRehabDeadline: $("house-premium-cantabria-rehab-deadline").checked === true, cantabriaRehabResidential: $("house-premium-cantabria-rehab-residential").checked === true, cantabriaRehabDocs: $("house-premium-cantabria-rehab-docs").checked === true, murciaFamilyIncome: Number($("house-premium-murcia-family-income").value || -1), murciaFamilyTitle: $("house-premium-murcia-family-title").checked === true, murciaFamilyExtra: Number($("house-premium-murcia-family-extra").value || 0), murciaPriorHomeSold: $("house-premium-murcia-prior-home-sold").checked === true, murciaNewSurface: Number($("house-premium-murcia-new-surface").value || 0), murciaPriorSurface: Number($("house-premium-murcia-prior-surface").value || 0), riojaGanancialOneSpouse: $("house-premium-rioja-ganancial-one-spouse").checked === true, riojaFamilyIncome: Number($("house-premium-rioja-family-income").value || -1), riojaFamilyTitle: $("house-premium-rioja-family-title").checked === true, riojaVpoFirstHome: $("house-premium-rioja-vpo-first-home").checked === true, riojaVpoCertificate: $("house-premium-rioja-vpo-certificate").checked === true, riojaVpoIncome: Number($("house-premium-rioja-vpo-income").value || -1), riojaVpoSavings: Number($("house-premium-rioja-vpo-savings").value || -1), riojaJoint: $("house-premium-rioja-joint").checked === true, riojaAnnexMunicipality: $("house-premium-rioja-annex-municipality").checked === true, riojaFamilyRecent: $("house-premium-rioja-family-recent").checked === true, riojaPriorHome: $("house-premium-rioja-prior-home").checked === true, riojaPriorHomeSold: $("house-premium-rioja-prior-home-sold").checked === true, riojaNewSurface: Number($("house-premium-rioja-new-surface").value || 0), riojaPriorSurface: Number($("house-premium-rioja-prior-surface").value || 0), date: $("house-premium-date").value })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        const reason = result.error || result.message || result.msg || result.code || ("HTTP " + response.status);
        throw new Error("El servidor rechazó el cálculo (" + response.status + "): " + reason);
      }
      if (result.status !== "calculated") throw new Error("Respuesta de cálculo no válida.");
      resultPanel.hidden = false;
      resultPanel.removeAttribute("hidden");
      resultPanel.style.display = "block";
      $("house-total").textContent = money(result.tax);
      $("house-detail").textContent = "Base introducida: " + money(result.base) + " · Territorio: " + ($("house-premium-region")?.selectedOptions?.[0]?.textContent || result.region) + " · Tipo aplicado: " + (result.rate * 100).toLocaleString("es-ES") + " % · " + result.reason + " · Norma: " + (result.source || "Normativa territorial 2026") + " · " + (result.note || "");
      const sourceLink = $("house-premium-source"); if (sourceLink && result.sourceUrl) sourceLink.href = result.sourceUrl;
    } catch (error) {
      resultPanel.hidden = false;
      resultPanel.removeAttribute("hidden");
      resultPanel.style.display = "block";
      $("house-total").textContent = "No calculado";
      $("house-detail").textContent = error instanceof Error ? error.message : "Error de cálculo.";
    } finally {
      button.disabled = false;
      button.textContent = "Calcular en servidor";
    }
  };
};

window.addEventListener("itprf-premium-area-restored", initHousingPremium);

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initHousingPremium, { once: true });
} else {
  initHousingPremium();
}
