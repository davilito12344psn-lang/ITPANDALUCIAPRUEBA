(() => {
  "use strict";
  const EXPECTED_ENGINE_VERSION="1.0.157";
  const form = document.getElementById("modelo100-form");
  if (!form) return;
  const versionLabel=document.getElementById("premium-irpf-version");
  if(versionLabel)versionLabel.textContent="Motor IRPF Modelo 100 Premium v"+EXPECTED_ENGINE_VERSION;
  const $ = id => document.getElementById(id);
  const citySelect=$("comunidad"),cityFlag=$("rentas-ceuta-melilla"),cityWrap=$("rentas-ceuta-melilla-wrap"),andaluciaPanel=$("andalucia-deductions"),aragonPanel=$("aragon-deductions"),asturiasPanel=$("asturias-celiac-deductions"),disabilitySelect=$("discapacidad"),disabilityWrap=$("disability-assistance-wrap"),disabilityFlag=$("discapacidad-asistencia");
  const syncTerritoryPanels=()=>{if(cityWrap)cityWrap.hidden=!(citySelect.value==="Ceuta"||citySelect.value==="Melilla");if(cityWrap&&cityWrap.hidden&&cityFlag)cityFlag.checked=false;if(andaluciaPanel)andaluciaPanel.hidden=citySelect.value!=="Andalucía";if(aragonPanel)aragonPanel.hidden=citySelect.value!=="Aragón";if(asturiasPanel)asturiasPanel.hidden=citySelect.value!=="Asturias";if(citySelect.value!=="Asturias"&&asturiasPanel){asturiasPanel.querySelectorAll("input[type=checkbox]").forEach(input=>input.checked=false);asturiasPanel.querySelectorAll("input[type=text]").forEach(input=>input.value="");asturiasPanel.querySelectorAll("input[type=number]").forEach(input=>input.value="0");}if(citySelect.value!=="Aragón"&&aragonPanel){aragonPanel.querySelectorAll("input[type=number]").forEach(input=>input.value="0");aragonPanel.querySelectorAll("input[type=checkbox]").forEach(input=>input.checked=false);aragonPanel.querySelectorAll("input[type=text]").forEach(input=>input.value="");}if(citySelect.value!=="Andalucía"&&andaluciaPanel){andaluciaPanel.querySelectorAll("input[type=number]").forEach(input=>input.value="0");andaluciaPanel.querySelectorAll("input[type=checkbox]").forEach(input=>input.checked=false);andaluciaPanel.querySelectorAll("select").forEach(select=>select.selectedIndex=0);andaluciaPanel.querySelectorAll("input[type=text]").forEach(input=>input.value="");}if(!["Andalucía","Aragón"].includes(citySelect.value)){["hijos","ascendientes"].forEach(id=>{const el=$(id);if(el)el.value="0";});["edades-descendientes","discapacidad-descendientes","asistencia-descendientes","edades-ascendientes","discapacidad-ascendientes","asistencia-ascendientes"].forEach(id=>{const el=$(id);if(el)el.value="";});["descendientes-ok","ascendientes-ok"].forEach(id=>{const el=$(id);if(el)el.checked=false;});}if(disabilityWrap)disabilityWrap.hidden=disabilitySelect.value!=="33-64";if(disabilityWrap&&disabilityWrap.hidden&&disabilityFlag)disabilityFlag.checked=false;if(!["Andalucía","Aragón"].includes(citySelect.value)&&disabilitySelect.value!=="no"){disabilitySelect.value="no";if(disabilityFlag)disabilityFlag.checked=false;}};
  citySelect.addEventListener("change",syncTerritoryPanels);disabilitySelect.addEventListener("change",syncTerritoryPanels);syncTerritoryPanels();
  const money = value => new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(Number(value) || 0);
  const num = id => Number($(id)?.value ?? 0) || 0;
  let panel = $("resultado-fiscal");
  if (!panel) {
    panel = document.createElement("div");
    panel.id = "resultado-fiscal";
    panel.className = "irpf-status";
    $("resumen-ingresos").parentElement.appendChild(panel);
  }
  const submitButton = form.querySelector('button[type="submit"]');
  if (submitButton) { submitButton.disabled = false; submitButton.textContent = "Calcular declaración en servidor"; }

  function updateSummary() {
    const total = ["salario","especie","capital","alquileres","actividad","ganancias"].reduce((sum,id)=>sum+num(id),0);
    $("resumen-ingresos").textContent = money(total);
    $("resumen-texto").textContent = "Suma de importes introducidos. El cálculo fiscal se realiza en servidor y solo se habilita cuando el supuesto coincide con el alcance legal implementado.";
    panel.hidden = true;
  }
  function showUnsupported(message) {
    panel.replaceChildren();
    const title = document.createElement("strong");
    title.textContent = "Resultado fiscal no calculado";
    const p = document.createElement("p");
    p.textContent = message;
    const note = document.createElement("p");
    note.textContent = "El motor no completa ni estima los datos que aún no cubre.";
    panel.append(title,p,note);
    panel.hidden = false;
  }
  form.addEventListener("input", updateSummary);
  form.addEventListener("change", updateSummary);
  form.addEventListener("reset", () => { if (cityFlag) cityFlag.checked = false; if (disabilityFlag) disabilityFlag.checked = false; queueMicrotask(() => { syncTerritoryPanels(); updateSummary(); }); });
  form.addEventListener("submit", async event => {
    event.preventDefault();
    panel.replaceChildren();
    const title = document.createElement("strong");
    title.textContent = "Verificando y calculando en servidor…";
    panel.append(title);
    panel.hidden = false;
    try {
      const client = typeof supabaseClient !== "undefined" ? supabaseClient : window.supabaseClient;
      if (!client) throw new Error("No se ha podido iniciar la sesión. Recarga la página e inicia sesión con Premium.");
      const { data, error } = await client.auth.getSession();
      const token = data?.session?.access_token;
      if (error || !token) throw new Error("Inicia sesión con tu cuenta Premium.");
      const parseList = id => { const raw = $(id)?.value?.trim() || ""; return raw ? raw.split(",").map(value => value.trim()) : []; };
      const parseAges = id => parseList(id).map(value => value === "" ? NaN : Number(value));
      const parseLevels = id => parseList(id).map(value => value.toLowerCase());
      const parseNeeds = id => { const values = parseList(id).map(value => value.toLowerCase()); if (values.some(value => !["no","si","sí"].includes(value))) throw new Error("Indica la necesidad de asistencia de cada familiar usando solo «no» o «sí», en el mismo orden."); return values.map(value => value !== "no"); };
      const childrenAges = parseAges("edades-descendientes");
      const childrenDisabilityLevels = parseLevels("discapacidad-descendientes");
      const childrenNeedsAssistance = parseNeeds("asistencia-descendientes");
      const ascendantsAges = parseAges("edades-ascendientes");
      const ascendantsDisabilityLevels = parseLevels("discapacidad-ascendientes");
      const ascendantsNeedsAssistance = parseNeeds("asistencia-ascendientes");
      const payload = {
        clientEngineVersion: EXPECTED_ENGINE_VERSION,
        year: $("ejercicio").value, community: $("comunidad").value, incomeCeutaMelilla: $("rentas-ceuta-melilla")?.checked === true, asturiasCeliacMembers: $("asturias-celiac-ok")?.checked===true?1:0, asturiasCeliacEligible: $("asturias-celiac-ok")?.checked===true, asturiasCeliacMedicalId: $("asturias-celiac-medical-id")?.value?.trim()||"", asturiasVitalExpenses: num("asturias-vital-expenses"), asturiasVitalEligible: $("asturias-vital-ok")?.checked===true, asturiasTransportExpenses: num("asturias-transport-expenses"), asturiasTransportEligible: $("asturias-transport-ok")?.checked===true, asturiasEmancipationExpenses: num("asturias-emancipation-expenses"), asturiasEmancipationEligible: $("asturias-emancipation-ok")?.checked===true, asturiasEvExpenses: num("asturias-ev-expenses"), asturiasEvPriorBase: num("asturias-ev-prior-base"), asturiasEvPlate: $("asturias-ev-plate")?.value?.trim()||"", asturiasEvEligible: $("asturias-ev-ok")?.checked===true, asturiasRentalAmount1: num("asturias-rent-amount1"), asturiasRentalAmount2: num("asturias-rent-amount2"), asturiasRentalLandlord1: $("asturias-rent-landlord1")?.value?.trim()||"", asturiasRentalLandlord2: $("asturias-rent-landlord2")?.value?.trim()||"", asturiasRentalEligible: $("asturias-rent-ok")?.checked===true, asturiasRentalEnhanced: $("asturias-rent-enhanced")?.checked===true, asturiasTrainingExpenses: num("asturias-training-expenses"), asturiasTrainingEligible: $("asturias-training-ok")?.checked===true, asturiasMoveExpenses: num("asturias-move-expenses"), asturiasMoveYear: num("asturias-move-year"), asturiasMoveEligible: $("asturias-move-ok")?.checked===true, asturiasMoveQualified: $("asturias-move-qualified")?.checked===true, asturiasHousingExpenses: num("asturias-housing-expenses"), asturiasHousingValue: num("asturias-housing-value"), asturiasHousingRisk: $("asturias-housing-risk")?.checked===true, asturiasHousingEnhanced: $("asturias-housing-enhanced")?.checked===true, asturiasHousingEligible: $("asturias-housing-ok")?.checked===true, asturiasProtectedHousingExpenses: num("asturias-protected-housing-expenses"), asturiasProtectedHousingYear: num("asturias-protected-housing-year"), asturiasProtectedHousingRehabCurrent: $("asturias-protected-housing-rehab")?.checked===true, asturiasProtectedHousingEligible: $("asturias-protected-housing-ok")?.checked===true, asturiasForestExpenses: num("asturias-forest-expenses"), asturiasForestEligible: $("asturias-forest-ok")?.checked===true, asturiasDescendantCareEligible: $("asturias-descendant-care-ok")?.checked===true, asturiasSecondChildCount: num("asturias-second-child-count"), asturiasSecondChildEligible: $("asturias-second-child-ok")?.checked===true, asturiasInternationalAdoptionCount: num("asturias-international-adoption-count"), asturiasInternationalAdoptionEligible: $("asturias-international-adoption-ok")?.checked===true, asturiasMultipleBirthCount: num("asturias-multiple-birth-count"), asturiasMultipleBirthEligible: $("asturias-multiple-birth-ok")?.checked===true,
        filing: $("situacion").value, age: num("edad"), children: num("hijos"), childrenAges, childrenDisabilityLevels, childrenNeedsAssistance, childrenEligible: $("descendientes-ok")?.checked === true, ascendants: num("ascendientes"), ascendantsAges, ascendantsDisabilityLevels, ascendantsNeedsAssistance, ascendantsEligible: $("ascendientes-ok")?.checked === true,
        disability: $("discapacidad").value, disabilityAssistance: $("discapacidad-asistencia")?.checked === true, andaluciaDisabledSpouse: $("andalucia-disability-spouse")?.checked === true, andaluciaSharesNif1: $("andalucia-shares-nif1")?.value?.trim().toUpperCase() || "", andaluciaSharesAmount1: num("andalucia-shares-amount1"), andaluciaSharesUniversity1: $("andalucia-shares-university1")?.checked === true, andaluciaSharesNif2: $("andalucia-shares-nif2")?.value?.trim().toUpperCase() || "", andaluciaSharesAmount2: num("andalucia-shares-amount2"), andaluciaSharesUniversity2: $("andalucia-shares-university2")?.checked === true, andaluciaSharesGeneralEligible: $("andalucia-shares-general-ok")?.checked === true, andaluciaSharesUniversityEligible: $("andalucia-shares-university-ok")?.checked === true,
        andaluciaBirthChildren: num("andalucia-nacimientos"), andaluciaBirthMultipleChildren: num("andalucia-nacimientos-multiples"), andaluciaBirthSharePct: num("andalucia-nacimiento-share"), andaluciaBirthSmallTown: $("andalucia-nacimiento-pueblo-ok")?.checked === true, andaluciaBirthEligible: $("andalucia-nacimiento-ok")?.checked === true,
        andaluciaInternationalAdoptionChildren: num("andalucia-adopcion-internacional"), andaluciaInternationalAdoptionSharePct: num("andalucia-adopcion-share"), andaluciaInternationalAdoptionEligible: $("andalucia-adopcion-ok")?.checked === true,
        andaluciaMonoparentalEligible: $("andalucia-monoparental-ok")?.checked === true, andaluciaFamilyNumerosaCategory: $("andalucia-familia-numerosa")?.value || "no", andaluciaFamilyNumerosaSharePct: num("andalucia-familia-numerosa-share"), andaluciaFamilyNumerosaEligible: $("andalucia-familia-numerosa-ok")?.checked === true,
        andaluciaEducationExpenses: num("andalucia-educacion"), andaluciaEducationChildrenCount: num("andalucia-educacion-hijos"), andaluciaEducationEligible: $("andalucia-educacion-ok")?.checked === true,
        andaluciaDomesticContributions: num("andalucia-domestic-contribuciones"), andaluciaDomesticCCC: $("andalucia-domestic-ccc")?.value?.trim() || "", andaluciaDomesticEligible: $("andalucia-domestic-ok")?.checked === true, andaluciaDomesticSpouseRegistered: $("andalucia-domestic-spouse-registered")?.checked === true, andaluciaDomesticSpouseWork: $("andalucia-domestic-spouse-work")?.checked === true, andaluciaDomesticSpouseAge75: $("andalucia-domestic-spouse-75")?.checked === true, andaluciaDomesticSingleParentWork: $("andalucia-domestic-single-parent-work")?.checked === true, aragonEcologicalDonations: num("aragon-donaciones-ecologicas"), aragonEcologicalDonationEligible: $("aragon-donaciones-ecologicas-ok")?.checked === true, aragonMabInvestment1: num("aragon-mab-amount1"), aragonMabNif1: $("aragon-mab-nif1")?.value?.trim().toUpperCase() || "", aragonMabInvestment2: num("aragon-mab-amount2"), aragonMabNif2: $("aragon-mab-nif2")?.value?.trim().toUpperCase() || "", aragonMabEligible: $("aragon-mab-ok")?.checked === true, aragonDationNif: $("aragon-dation-nif")?.value?.trim().toUpperCase() || "", aragonDationForeignId: $("aragon-dation-foreign-id")?.checked === true, aragonDationRent: num("aragon-dation-rent"), aragonDationEligible: $("aragon-dation-ok")?.checked === true, aragonRuralHomeAmount: num("aragon-rural-home-amount"), aragonRuralHomeEligible: $("aragon-rural-home-ok")?.checked === true, aragonSocialEconomyNif1: $("aragon-social-nif1")?.value?.trim().toUpperCase() || "", aragonSocialEconomyInvestment1: num("aragon-social-amount1"), aragonSocialEconomyNif2: $("aragon-social-nif2")?.value?.trim().toUpperCase() || "", aragonSocialEconomyInvestment2: num("aragon-social-amount2"), aragonSocialEconomyEligible: $("aragon-social-ok")?.checked === true, aragonTerrorismHomeAmount: num("aragon-terrorism-home-amount"), aragonTerrorismHomeEligible: $("aragon-terrorism-home-ok")?.checked === true, aragonExtremeResidenceEligible: $("aragon-extreme-residence-ok")?.checked === true, aragonNewEntityNif1: $("aragon-new-entity-nif1")?.value?.trim().toUpperCase() || "", aragonNewEntityExcess1: num("aragon-new-entity-excess1"), aragonNewEntityNif2: $("aragon-new-entity-nif2")?.value?.trim().toUpperCase() || "", aragonNewEntityExcess2: num("aragon-new-entity-excess2"), aragonNewEntityEligible: $("aragon-new-entity-ok")?.checked === true, aragonDependentCareEligible: $("aragon-dependent-care-ok")?.checked === true, aragonSmallTownBirthEligible: $("aragon-small-town-birth-ok")?.checked === true, aragonSmallTownBirthFirstCount: num("aragon-small-town-first-count"), aragonSmallTownBirthSecondCount: num("aragon-small-town-second-count"), aragonThirdChildBirthEligible: $("aragon-third-child-birth-ok")?.checked === true, aragonThirdChildBirthCount: num("aragon-third-child-birth-count"), aragonDisabledChildBirthEligible: $("aragon-disabled-child-birth-ok")?.checked === true, aragonDisabledChildBirthCount: num("aragon-disabled-child-birth-count"), aragonDisabledChildBirthNoOverlap: $("aragon-disabled-child-no-overlap")?.checked === true, aragonInternationalAdoptionEligible: $("aragon-international-adoption-ok")?.checked === true, aragonInternationalAdoptionCount: num("aragon-international-adoption-count"), aragonSchoolBookEligible: $("aragon-school-books-ok")?.checked === true, aragonSchoolBookChildren: num("aragon-school-books-children"), aragonSchoolBookExpenses: num("aragon-school-books-expenses"), aragonSchoolBookLargeFamily: $("aragon-school-books-large-family")?.checked === true, aragonDaycareExpenses: num("aragon-daycare-expenses"), aragonDaycareEligible: $("aragon-daycare-ok")?.checked === true, aragonDaycareTurnedThree: $("aragon-daycare-turned-three")?.checked === true, aragonSupportClassExpenses: num("aragon-support-class-expenses"), aragonSupportClassAid: num("aragon-support-class-aid"), aragonSupportClassEligible: $("aragon-support-class-ok")?.checked === true, aragonSupportClassLargeFamily: $("aragon-support-class-large-family")?.checked === true, aragonAutonomyExpenses: num("aragon-autonomy-expenses"), aragonAutonomyAid: num("aragon-autonomy-aid"), aragonAutonomyEligible: $("aragon-autonomy-ok")?.checked === true, aragonAutonomyLargeFamily: $("aragon-autonomy-large-family")?.checked === true, andaluciaDisabilityAssistanceContributions: num("andalucia-asistencia-contribuciones"), andaluciaDisabilityAssistanceCCC: $("andalucia-asistencia-ccc")?.value?.trim() || "", andaluciaDisabilityAssistanceEligible: $("andalucia-asistencia-ok")?.checked === true, andaluciaDifferentDomesticEmployees: $("andalucia-distintos-empleados")?.checked === true,
        salary: num("salario"), species: num("especie"),
        socialSecurity: num("ss"), withheld: num("retenciones"),
        capital: num("capital"), rentals: num("alquileres"), business: num("actividad"),
        gains: num("ganancias"), contributions: num("aportaciones"), donations: num("donativos"),
        legalDefenseInvoiceTotal: num("gastos-defensa-factura"), stateLegalDefenseExpense: num("gastos-defensa-estatal"), legalDefenseEligible: $("gastos-defensa-laboral-ok")?.checked === true, andaluciaLegalDefenseDeductionInput: num("andalucia-defensa-cuota"), andaluciaLegalDefenseTypeEligible: $("andalucia-defensa-tipo-ok")?.checked === true,
        andaluciaHousingAmounts: num("andalucia-vivienda"), andaluciaHousingHabitualEligible: $("andalucia-vivienda-habitual-ok")?.checked === true, andaluciaHousingProtected: $("andalucia-vivienda-protegida-ok")?.checked === true, andaluciaHousingHistoryAdjusted: $("andalucia-vivienda-historial-ok")?.checked === true,
        andaluciaRentalAmounts: num("andalucia-alquiler"), andaluciaRentalTotalAmounts: num("andalucia-alquiler-total"), andaluciaRentalHabitualEligible: $("andalucia-alquiler-habitual-ok")?.checked === true, andaluciaRentalContractHolder: $("andalucia-alquiler-contrato-ok")?.checked === true, andaluciaRentalLandlordNifAvailable: $("andalucia-alquiler-nif-ok")?.checked === true, andaluciaRentalLandlordNif: $("andalucia-alquiler-arrendador-nif")?.value?.trim().toUpperCase() || "", andaluciaRentalLandlordForeignId: $("andalucia-alquiler-arrendador-extranjero")?.checked === true, andaluciaRentalVictimEligible: $("andalucia-alquiler-victima-ok")?.checked === true,
        andaluciaEcologicalDonations: num("andalucia-ecologico"), andaluciaEcologicalDonationEligible: $("andalucia-ecologico-ok")?.checked === true,
        andaluciaSportNif1: $("andalucia-deporte-nif1")?.value?.trim().toUpperCase() || "", andaluciaSportAmount1: num("andalucia-deporte-importe1"), andaluciaSportNif2: $("andalucia-deporte-nif2")?.value?.trim().toUpperCase() || "", andaluciaSportAmount2: num("andalucia-deporte-importe2"), andaluciaSportNif3: $("andalucia-deporte-nif3")?.value?.trim().toUpperCase() || "", andaluciaSportAmount3: num("andalucia-deporte-importe3"), andaluciaSportNif4: $("andalucia-deporte-nif4")?.value?.trim().toUpperCase() || "", andaluciaSportAmount4: num("andalucia-deporte-importe4"), andaluciaSportNif5: $("andalucia-deporte-nif5")?.value?.trim().toUpperCase() || "", andaluciaSportAmount5: num("andalucia-deporte-importe5"), andaluciaSportNif6: $("andalucia-deporte-nif6")?.value?.trim().toUpperCase() || "", andaluciaSportAmount6: num("andalucia-deporte-importe6"), andaluciaSportNif7: $("andalucia-deporte-nif7")?.value?.trim().toUpperCase() || "", andaluciaSportAmount7: num("andalucia-deporte-importe7"), andaluciaSportEligible: $("andalucia-deporte-ok")?.checked === true,
        andaluciaVeterinaryExpenses: num("andalucia-veterinario"), andaluciaVeterinaryEligible: $("andalucia-veterinario-ok")?.checked === true,
        andaluciaCeliacMembers: num("andalucia-celiacos"), andaluciaCeliacEligible: $("andalucia-celiac-ok")?.checked === true, andaluciaCeliacSpouseIncluded: $("andalucia-celiac-spouse")?.checked === true, andaluciaCeliacMedicalId: $("andalucia-celiac-medical-id")?.value?.trim() || ""
      };
      const response = await fetch(SUPABASE_URL + "/functions/v1/premium-irpf-calculate", {
        method: "POST", mode: "cors", credentials: "omit", cache: "no-store",
        headers: { "Content-Type": "application/json", "apikey": SUPABASE_PUBLISHABLE_KEY, "Authorization": "Bearer " + token },
        body: JSON.stringify(payload)
      });
      const result = await response.json().catch(() => ({}));
      if (result.engineVersion !== EXPECTED_ENGINE_VERSION) throw new Error("Versión de motor desactualizada: cliente "+EXPECTED_ENGINE_VERSION+", servidor "+(result.engineVersion || "sin versión")+". No se muestra un resultado potencialmente incompleto.");
      if (!response.ok) throw new Error(result.error || "No se pudo completar el cálculo.");
      if (result.status === "unsupported") { showUnsupported(result.message); return; }
      if (result.status !== "calculated") throw new Error("Respuesta de cálculo no válida.");
      if (typeof result.ceutaMelillaDeduction !== "number" || typeof result.andaluciaDeductionsApplied !== "number" || typeof result.asturiasCeliacDeduction !== "number" || typeof result.asturiasVitalDeduction !== "number" || typeof result.asturiasTransportDeduction !== "number" || typeof result.asturiasEmancipationDeduction !== "number" || typeof result.asturiasEvDeduction !== "number" || typeof result.asturiasRentalDeduction !== "number" || typeof result.asturiasTrainingDeduction !== "number" || typeof result.asturiasMoveDeduction !== "number" || typeof result.asturiasHousingDeduction !== "number" || typeof result.asturiasProtectedHousingDeduction !== "number" || typeof result.asturiasForestDeduction !== "number" || typeof result.asturiasDescendantCareDeduction !== "number" || typeof result.asturiasSecondChildDeduction !== "number" || typeof result.asturiasInternationalAdoptionDeduction !== "number" || typeof result.asturiasMultipleBirthDeduction !== "number" || typeof result.stateLegalDefenseExpense !== "number" || typeof result.andaluciaLegalDefenseDeduction !== "number" || typeof result.andaluciaHousingDeduction !== "number" || typeof result.andaluciaRentalDeduction !== "number" || typeof result.andaluciaLegalDefenseDeduction !== "number" || typeof result.andaluciaEcologicalDonationDeduction !== "number" || typeof result.andaluciaSportDeduction !== "number" || typeof result.andaluciaVeterinaryDeduction !== "number" || typeof result.andaluciaCeliacDeduction !== "number" || typeof result.andaluciaDisabilityDeduction !== "number" || typeof result.andaluciaDisabledSpouseDeduction !== "number" || typeof result.andaluciaSharesDeduction !== "number" || typeof result.andaluciaBirthDeduction !== "number" || typeof result.andaluciaInternationalAdoptionDeduction !== "number" || typeof result.andaluciaMonoparentalDeduction !== "number" || typeof result.andaluciaFamilyNumerosaDeduction !== "number" || typeof result.andaluciaEducationDeduction !== "number" || typeof result.andaluciaDomesticDeduction !== "number" || typeof result.andaluciaDisabilityAssistanceGeneralDeduction !== "number" || typeof result.andaluciaDisabilityAssistanceCareDeduction !== "number" || typeof result.aragonEcologicalDonationDeduction !== "number" || typeof result.aragonMabDeduction !== "number" || typeof result.aragonOver70Deduction !== "number" || typeof result.aragonDationDeduction !== "number" || typeof result.aragonRuralHomeDeduction !== "number" || typeof result.aragonSocialEconomyDeduction !== "number" || typeof result.aragonTerrorismHomeDeduction !== "number" || typeof result.aragonExtremeResidenceDeduction !== "number" || typeof result.aragonNewEntityDeduction !== "number" || typeof result.aragonDependentCareDeduction !== "number" || typeof result.aragonSmallTownBirthDeduction !== "number" || typeof result.aragonThirdChildBirthDeduction !== "number" || typeof result.aragonDisabledChildBirthDeduction !== "number" || typeof result.aragonInternationalAdoptionDeduction !== "number" || typeof result.aragonSchoolBookDeduction !== "number" || typeof result.aragonDaycareDeduction !== "number" || typeof result.aragonSupportClassDeduction !== "number" || typeof result.aragonAutonomyDeduction !== "number" || typeof result.workIncomeDeduction !== "number" || typeof result.stateMinimum !== "number" || typeof result.regionMinimum !== "number" || !result.modelo100Boxes || typeof result.modelo100Boxes !== "object" || !result.modelo100AdditionalData || typeof result.modelo100AdditionalData !== "object") throw new Error("La función de cálculo activa no corresponde a esta versión del cliente. No se muestra un resultado potencialmente incompleto; es necesario actualizar el motor Premium de Supabase.");

      const aragonDeductionsApplied = [result.aragonEcologicalDonationDeduction,result.aragonMabDeduction,result.aragonOver70Deduction,result.aragonDationDeduction,result.aragonRuralHomeDeduction,result.aragonSocialEconomyDeduction,result.aragonTerrorismHomeDeduction,result.aragonExtremeResidenceDeduction,result.aragonNewEntityDeduction,result.aragonDependentCareDeduction,result.aragonSmallTownBirthDeduction,result.aragonThirdChildBirthDeduction,result.aragonDisabledChildBirthDeduction,result.aragonInternationalAdoptionDeduction,result.aragonSchoolBookDeduction,result.aragonDaycareDeduction,result.aragonSupportClassDeduction,result.aragonAutonomyDeduction].reduce((sum,value)=>sum+value,0);
      panel.replaceChildren();
      const heading = document.createElement("strong");
      heading.textContent = "Cálculo IRPF 2025 · supuesto de nómina simple";
      panel.append(heading);
      const lines = [
        ["Rendimiento íntegro del trabajo", result.salary],
        ["Seguridad Social deducible", -result.socialSecurity],
        ["Gastos de defensa jurídica deducibles art. 19 LIRPF", -result.stateLegalDefenseExpense],
        ["Otros gastos art. 19.2.f LIRPF", -result.otherExpenses],
        ["Rendimiento neto del trabajo", result.net],
        ["Reducción art. 20 LIRPF", -result.reduction],
        ["Base liquidable general utilizada", result.taxable],
        ["Mínimo personal/familiar estatal aplicado", result.stateMinimum],
        ["Mínimo personal/familiar autonómico aplicado", result.regionMinimum],
        ["Cuota íntegra estatal", result.stateQuota],
        ["Cuota íntegra autonómica · " + result.community, result.regionalQuota],
        ["Cuota íntegra general conjunta", result.grossQuota],
        ["Deducción Andalucía · vivienda habitual", -result.andaluciaHousingDeduction],
        ["Deducción Andalucía · alquiler de vivienda habitual", -result.andaluciaRentalDeduction],
        ["Deducción Andalucía · defensa jurídica laboral", -result.andaluciaLegalDefenseDeduction],
        ["Deducción Andalucía · donativos ecológicos", -result.andaluciaEcologicalDonationDeduction],
        ["Deducción Andalucía · práctica deportiva", -result.andaluciaSportDeduction],
        ["Deducción Andalucía · gastos veterinarios", -result.andaluciaVeterinaryDeduction],
        ["Deducción Andalucía · enfermedad celíaca", -result.andaluciaCeliacDeduction],
        ["Deducción Andalucía · discapacidad del contribuyente", -result.andaluciaDisabilityDeduction],
        ["Deducción Andalucía · cónyuge/pareja con discapacidad", -result.andaluciaDisabledSpouseDeduction],
        ["Deducción Andalucía · inversión en acciones/participaciones", -result.andaluciaSharesDeduction],
        ["Deducción Andalucía · ayuda doméstica", -result.andaluciaDomesticDeduction],
        ["Deducción Andalucía · discapacidad de ascendientes/descendientes", -result.andaluciaDisabilityAssistanceGeneralDeduction],
        ["Deducción Andalucía · asistencia de terceras personas", -result.andaluciaDisabilityAssistanceCareDeduction],
        ["Deducción Aragón · donaciones ecológicas e I+D (casilla 0870)", -result.aragonEcologicalDonationDeduction],
        ["Deducción Aragón · inversión MAB (casilla 0872)", -result.aragonMabDeduction],
        ["Deducción Aragón · mayores de 70 años (casilla 0878)", -result.aragonOver70Deduction],
        ["Deducción Aragón · alquiler por dación en pago (casilla 0876)", -result.aragonDationDeduction],
        ["Deducción Aragón · vivienda en núcleo rural (casilla 0874)", -result.aragonRuralHomeDeduction], ["Deducción Aragón · inversión en economía social (casilla 0879)", -result.aragonSocialEconomyDeduction], ["Deducción Aragón · vivienda protegida víctimas del terrorismo (casilla 0871)", -result.aragonTerrorismHomeDeduction], ["Deducción Aragón · residencia en asentamiento de riesgo extremo (casilla 1850)", -result.aragonExtremeResidenceDeduction], ["Deducción Aragón · inversión en entidades nuevas (casilla 0873)", -result.aragonNewEntityDeduction], ["Deducción Aragón · cuidado de personas dependientes (casilla 0869)", -result.aragonDependentCareDeduction], ["Deducción Aragón · primer/segundo hijo en municipio pequeño (casilla 0880)", -result.aragonSmallTownBirthDeduction], ["Deducción Aragón · tercer hijo o sucesivos (casilla 0866)", -result.aragonThirdChildBirthDeduction], ["Deducción Aragón · hijo nacido/adoptado con discapacidad (casilla 0867)", -result.aragonDisabledChildBirthDeduction], ["Deducción Aragón · adopción internacional (casilla 0868)", -result.aragonInternationalAdoptionDeduction], ["Deducción Aragón · libros y material escolar (casilla 0875)", -result.aragonSchoolBookDeduction],
        ["Deducción Aragón · gastos de guardería (casilla 0881)", -result.aragonDaycareDeduction],
        ["Deducción Aragón · clases de apoyo/refuerzo (casilla 0885)", -result.aragonSupportClassDeduction],
        ["Deducción Aragón · formación para autonomía (casilla 0888)", -result.aragonAutonomyDeduction],
        ["Deducción Andalucía · nacimiento/adopción", -result.andaluciaBirthDeduction],
        ["Deducción Andalucía · adopción internacional", -result.andaluciaInternationalAdoptionDeduction],
        ["Deducción Andalucía · familia monoparental", -result.andaluciaMonoparentalDeduction],
        ["Deducción Andalucía · familia numerosa", -result.andaluciaFamilyNumerosaDeduction],
        ["Deducción Andalucía · gastos educativos", -result.andaluciaEducationDeduction],
        ["Total deducciones autonómicas Andalucía aplicadas", -result.andaluciaDeductionsApplied],
        ["Total deducciones autonómicas Aragón aplicadas", -aragonDeductionsApplied],
        ["Deducción por rentas obtenidas en Ceuta/Melilla", -result.ceutaMelillaDeduction],
        ["Deducción por obtención de rendimientos del trabajo (DA 61 LIRPF)", -result.workIncomeDeduction],
        ["Retenciones introducidas", -result.withheld]
      ];
      for (const [label,value] of lines) {
        const p = document.createElement("p");
        p.textContent = label + ": " + (Number(value)<0 ? "−" + money(Math.abs(Number(value))) : money(value));
        panel.append(p);
      }
      const balance = document.createElement("p");
      balance.className = "irpf-result";
      balance.textContent = (result.balance >= 0 ? "Diferencia estimada a ingresar: " : "Diferencia estimada a devolver: ") + money(Math.abs(result.balance));
      panel.append(balance);
      const boxesHeading = document.createElement("strong");
      boxesHeading.textContent = "Casillas del Modelo 100 calculadas (solo importes soportados)";
      panel.append(boxesHeading);
      const populatedBoxes = Object.entries(result.modelo100Boxes)
        .filter(([, value]) => typeof value === "number" && value > 0)
        .sort(([a], [b]) => Number(a) - Number(b));
      if (populatedBoxes.length === 0) {
        const emptyBoxes = document.createElement("p");
        emptyBoxes.textContent = "No hay deducciones positivas para consignar en casillas autonómicas/estatales de este resultado.";
        panel.append(emptyBoxes);
      } else {
        for (const [box, value] of populatedBoxes) {
          const p = document.createElement("p");
          p.textContent = "Casilla [" + box + "]: " + money(value);
          panel.append(p);
        }
      }
      const additionalEntries = Object.entries(result.modelo100AdditionalData || {})
        .filter(([, value]) => value !== "" && value !== null && value !== undefined)
        .sort(([a], [b]) => Number(a) - Number(b));
      if (additionalEntries.length) {
        const additionalHeading = document.createElement("strong");
        additionalHeading.textContent = "Datos adicionales de anexos del Modelo 100";
        panel.append(additionalHeading);
        for (const [box, value] of additionalEntries) {
          const p = document.createElement("p");
          p.textContent = "Dato auxiliar [" + box + "]: " + value;
          panel.append(p);
        }
      }
      const auxiliaryEntries = Object.entries(result.modelo100AuxiliaryData || {});
      if (auxiliaryEntries.length) {
        const auxiliaryHeading = document.createElement("strong");
        auxiliaryHeading.textContent = "Datos estructurados para Renta WEB (sin casilla numérica independiente)";
        panel.append(auxiliaryHeading);
        for (const [key, value] of auxiliaryEntries) {
          const p = document.createElement("p");
          p.textContent = key.replaceAll("_", " ") + ": " + value;
          panel.append(p);
        }
      }
      const scope = document.createElement("p");
      scope.textContent = result.message;
      panel.append(scope);
      panel.hidden = false;
    } catch (error) {
      showUnsupported(error instanceof Error ? error.message : "Error de cálculo.");
    }
  });
  updateSummary();
})();