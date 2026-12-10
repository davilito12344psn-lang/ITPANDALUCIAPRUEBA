const rulesUrl = new URL("../../../../itp-vehiculos-premium-rules-2026.json", import.meta.url);
const engineUrl = new URL("../index.ts", import.meta.url);
const rules = JSON.parse(await Deno.readTextFile(rulesUrl));
const engine = await Deno.readTextFile(engineUrl);
const housingEngineUrl = new URL("../../premium-itp-housing-calculate/index.ts", import.meta.url);
const housingEngine = await Deno.readTextFile(housingEngineUrl);

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

Deno.test("17 comunidades autónomas en orden alfabético", () => {
  const expected = [
    "andalucia","aragon","asturias","baleares","canarias","cantabria",
    "castilla-la-mancha","castilla-y-leon","cataluna","extremadura","galicia",
    "la-rioja","madrid","murcia","navarra","pais-vasco","comunitat-valenciana"
  ];
  assert(rules.jurisdictions.length === 17, "El ruleset debe contener exactamente 17 CCAA.");
  assert(JSON.stringify(rules.jurisdictions.map((j: any) => j.code)) === JSON.stringify(expected),
    "Las CCAA no están ordenadas o falta alguna jurisdicción.");
});

Deno.test("Todas las jurisdicciones tienen tipo general y fuente oficial", () => {
  for (const jurisdiction of rules.jurisdictions) {
    assert(typeof jurisdiction.generalRate === "number", `Falta tipo general en ${jurisdiction.code}`);
    assert(typeof jurisdiction.source === "string" && jurisdiction.source.startsWith("https://"),
      `Falta fuente oficial en ${jurisdiction.code}`);
  }
});

Deno.test("Canarias aplica el tipo general del 5,5 % a bienes muebles", () => {
  const canarias = rules.jurisdictions.find((j: any) => j.code === "canarias");
  assert(canarias.generalRate === 0.055, "Canarias debe aplicar el 5,5 % general en bienes muebles.");
  assert(canarias.legalBasis.includes("5,5 %"), "La base legal debe documentar el tipo correcto.");
  assert(engine.includes('"canarias":0.055'), "El motor de cálculo debe aplicar el 5,5 % en Canarias.");
  assert(!engine.includes('"canarias":0.04'), "El motor no debe conservar el tipo incorrecto del 4 % en Canarias.");
});


Deno.test("La exclusión de vehículos históricos se aplica a la cuota mínima de turismos de Cantabria", () => {
  assert(engine.includes('region === "cantabria") {\n      if (isCar && registration !== null && isOlderThanYears(registration, purchase, 10) && !isHistorical'),
    "Cantabria excluye los vehículos históricos de las cuotas mínimas para turismos/todoterrenos.");
  assert(engine.includes('region === "aragon" && registration !== null && isOlderThanYears(registration, purchase, 10) && isTransport)'),
    "La regla aragonesa de cuotas fijas no debe introducir una exclusión no prevista en el artículo 121-6.");
});

Deno.test("Cantabria incluye el umbral exacto de cinco años para vehículos comerciales", () => {
  assert(engine.includes('vehicleClass === "comercial" && registration !== null && isAtLeastYears(registration, purchase, 5)'),
    "La tabla de Cantabria incluye desde cinco años; el aniversario exacto debe entrar en el tramo.");
  assert(engine.includes("if (isOlderThanYears(registration!, purchase, 12))"),
    "El tramo de más de doce años debe seguir teniendo prioridad.");
});

Deno.test("Canarias reserva las cuotas fijas a turismos no históricos", () => {
  assert(engine.includes('region === "canarias" && vehicleClass === "turismo" && registration !== null && isOlderThanYears(registration, purchase, 10) && !isHistorical'),
    "El art. 38 ter de Canarias limita las cuotas fijas a turismos de más de diez años y excluye históricos.");
  assert(engine.includes('"canarias":0.055'), "El resto de transmisiones de vehículos debe usar el 5,5 % general.");
});

Deno.test("Los identificadores documentados existen en el motor desplegable", () => {
  for (const jurisdiction of rules.jurisdictions) {
    for (const rule of jurisdiction.rules ?? []) {
      assert(engine.includes(rule.id), `La regla ${rule.id} de ${jurisdiction.code} no está en index.ts`);
    }
    for (const territory of jurisdiction.foralTerritories ?? []) {
      for (const rule of territory.rules ?? []) {
        assert(engine.includes(rule.id), `La regla ${rule.id} de ${territory.code} no está en index.ts`);
      }
    }
  }
});

Deno.test("Las reglas con cuota mínima no se confunden con cuota fija", () => {
  const cantabria = rules.jurisdictions.find((j: any) => j.code === "cantabria");
  const car = cantabria.rules.find((r: any) => r.id === "CB-CAR-MINIMUM");
  const commercial = cantabria.rules.find((r: any) => r.id === "CB-COMMERCIAL-MINIMUM");
  assert(car.application.includes("mayor"), "La cuota mínima de turismos debe compararse con el tipo porcentual.");
  assert(commercial.application.includes("mayor"), "La cuota mínima comercial debe compararse con el tipo porcentual.");
  assert(engine.includes("Math.max(proportionalTax, minimum)"), "El motor no aplica el máximo entre tipo y cuota mínima.");
});

Deno.test("Los beneficios de tipo cero y la ausencia de autoliquidación son distintos", () => {
  const baleares = rules.jurisdictions.find((j: any) => j.code === "baleares");
  const cataluna = rules.jurisdictions.find((j: any) => j.code === "cataluna");
  assert(baleares.rules.find((r: any) => r.id === "IB-CICLOMOTOR-NO-RETURN").filingExempt === true,
    "El ciclomotor balear debe reflejar la no obligación de autoliquidar.");
  assert(cataluna.rules.find((r: any) => r.id === "CT-ZERO-EMISSION").filingExempt === false,
    "El 0 % catalán de cero emisiones no elimina la obligación de autoliquidar.");
  assert(engine.includes('status:"exempt"'), "El motor debe diferenciar los supuestos sin obligación de autoliquidar.");
});

Deno.test("El País Vasco separa los tres territorios históricos", () => {
  const pv = rules.jurisdictions.find((j: any) => j.code === "pais-vasco");
  assert(pv.foralTerritories.map((t: any) => t.code).join(",") === "alava,bizkaia,gipuzkoa",
    "Falta Álava, Bizkaia o Gipuzkoa.");
  assert(engine.includes('foralTerritory === "bizkaia"'), "No está implementada la regla foral de Bizkaia.");
});

Deno.test("Cada comunidad está vinculada a fuentes oficiales monitorizadas", () => {
  for (const jurisdiction of rules.jurisdictions) {
    if (jurisdiction.code === "pais-vasco") {
      assert(jurisdiction.monitorSourceIds?.length === 4, "País Vasco debe monitorizar Álava, Bizkaia y las dos fuentes oficiales de Gipuzkoa.");
    } else if (jurisdiction.code === "cataluna") {
      assert(jurisdiction.monitorSourceIds?.includes("itp-vehiculos-cataluna-cero-emisiones"),
        "Cataluña debe monitorizar también el Decreto-ley 5/2025.");
    } else {
      assert(typeof jurisdiction.monitorSourceId === "string", `Falta source monitor en ${jurisdiction.code}`);
    }
  }
  assert(rules.sourceMonitoring.schedule === "Cada 4 horas (cron legal-normative-monitor-every-4h)",
    "La frecuencia de vigilancia normativa debe coincidir con el cron activo.");
  assert(rules.sourceMonitoring.cronExpression === "0 */4 * * *", "La expresión cron debe coincidir con la programación activa.");
  assert(rules.sharedMonitoredSources.some((s: any) => s.id === "itp-vehiculos-orden-precios-medios-2026"),
    "Falta monitorizar la orden de precios medios 2026.");
});

Deno.test("Los adquirentes no residentes se derivan a revisión", () => {
  assert(rules.limitations.some((item: string) => item.includes("no residentes")),
    "El ruleset debe declarar el límite de adquirentes no residentes.");
  assert(engine.includes('acquirerType === "no-residente"'),
    "El motor debe bloquear el cálculo automático para no residentes.");
});

Deno.test("La versión del ruleset coincide con la versión del motor", () => {
  assert(rules.rulesetId === "ES-ITP-VEHICULOS-2026-12-10", "Identificador inesperado del ruleset.");
  assert(engine.includes(rules.rulesetId), "El motor no devuelve el identificador de ruleset documentado.");
});

Deno.test("La depreciación de autocaravanas usa la escala específica del Anexo IV", () => {
  assert(engine.includes("const camperFactors = [1, 0.87, 0.77, 0.71, 0.65, 0.59, 0.53, 0.48, 0.43, 0.38, 0.33, 0.29, 0.25, 0.22, 0.19, 0.16, 0.14, 0.12, 0.10]"),
    "Falta la escala de depreciación de autocaravanas/campers del Anexo IV.");
  assert(engine.includes('vehicleClass === "autocaravana" ? camperFactors : standardFactors'),
    "La clase autocaravana no está conectada a su escala específica.");
  assert(engine.includes("depreciation(registration, purchase, vehicleClass)"),
    "La clase del vehículo no se transmite al cálculo de depreciación.");
});

Deno.test("La búsqueda BOE Premium queda separada y protegida", async () => {
  const lookupUrl = new URL("../../premium-itp-vehicle-lookup/index.ts", import.meta.url);
  const lookup = await Deno.readTextFile(lookupUrl);
  assert(lookup.includes('rpc("puede_usar_modulo"') && lookup.includes("moduleAllowed !== true"), "La búsqueda debe exigir el permiso de módulo concedido por suscripción activa o compra individual verificada.");
  assert(lookup.includes("SUPABASE_SERVICE_ROLE_KEY"), "La búsqueda no utiliza acceso servidor para la tabla privada.");
  assert(lookup.includes("auth.getUser(token)"), "La búsqueda no valida el token de sesión.");
  assert(rules.vehiclePriceCatalog2026?.importedDistinctRows === 70852,
    "El ruleset no documenta el tamaño del catálogo importado.");
  assert(rules.vehiclePriceCatalog2026?.sourceReference === "BOE-A-2025-26357",
    "El catálogo no identifica la fuente normativa.");
});

Deno.test("La migración evita duplicados aunque falten datos técnicos", async () => {
  const migrationUrl = new URL("../../../migrations/20261210000000_create_vehicle_price_tables_2026.sql", import.meta.url);
  const migration = await Deno.readTextFile(migrationUrl);
  assert(migration.includes("nulls not distinct"), "La tabla debe impedir duplicados exactos con campos técnicos nulos.");
});

Deno.test("El valor inicial BOE exige fecha de primera matriculación", () => {
  assert(engine.includes("if (!tableDirect && tableInitial > 0 && !registration)"),
    "El motor no debe ignorar el valor inicial BOE cuando falta la fecha de primera matriculación.");
  assert(engine.includes("Anexo IV exige aplicar la depreciación por años de uso"),
    "El motor debe explicar por qué necesita la fecha de primera matriculación.");
});


Deno.test("La selección BOE se verifica en servidor antes de usar el precio", () => {
  assert(engine.includes("input.vehicleTableId"), "El motor debe recibir el identificador de la versión BOE.");
  assert(engine.includes('source_reference !== "BOE-A-2025-26357"'), "El motor debe comprobar la referencia oficial.");
  assert(engine.includes('source_annex !== "I"'), "El motor debe comprobar que el registro pertenece al Anexo I.");
  assert(engine.includes("verifiedBoeSelection"), "El resultado debe indicar si la selección quedó verificada.");
  assert(engine.includes("expectedFuel[String(boeRow.engine_type)]"), "El motor debe contrastar también el combustible/tecnología.");
  assert(engine.includes("if (!tableDirect) tableInitial = Number(boeRow.value_eur)"),
    "El precio inicial debe proceder del registro del servidor y no del valor enviado por el navegador.");
});

Deno.test("La interfaz envía el identificador BOE y lo invalida al editar datos", async () => {
  const uiUrl = new URL("../../../../calculadora-premium.js", import.meta.url);
  const ui = await Deno.readTextFile(uiUrl);
  assert(ui.includes("selectedBoeVehicleId = Number(row.id)"), "La interfaz debe guardar el identificador de la versión elegida.");
  assert(ui.includes("vehicleTableId: selectedBoeVehicleId"), "La interfaz debe enviar el identificador al motor Premium.");
  assert(ui.includes("clearBoeSelection"), "La interfaz debe invalidar la selección cuando se modifican los datos.");
  assert(ui.includes("itp-motor"), "La edición manual del combustible debe invalidar la selección BOE.");
  assert(ui.includes("M: 'otro', Elc: 'electrico', H: 'otro'"), "La interfaz debe mapear los combustibles menos frecuentes.");
});


Deno.test("Ceuta y Melilla están disponibles como ciudades autónomas", async () => {
  assert(engine.includes('"ceuta","melilla"'), "El motor debe reconocer Ceuta y Melilla como jurisdicciones.");
  assert(engine.includes('region === "ceuta" || region === "melilla"'), "Ambas ciudades deben tener una regla explícita.");
  const htmlUrl = new URL("../../../../calculadora.html", import.meta.url);
  const html = await Deno.readTextFile(htmlUrl);
  assert(html.includes('<option value="ceuta">Ceuta</option>'), "Falta Ceuta en el selector.");
  assert(html.includes('<option value="melilla">Melilla</option>'), "Falta Melilla en el selector.");
});

Deno.test("El catálogo BOE documenta la deduplicación del conjunto importado", () => {
  assert(rules.vehiclePriceCatalog2026?.importedDistinctRows === 70852,
    "El total de filas únicas debe coincidir con la base de datos.");
  assert(rules.vehiclePriceCatalog2026?.exactDuplicateRowsOmitted === 34,
    "Las 34 filas duplicadas omitidas deben estar documentadas.");
  assert(rules.vehiclePriceCatalog2026?.annex === "I",
    "El origen debe identificar el Anexo I.");
});


Deno.test("Navarra aplica la exención de vehículos usados con los límites legales exactos", () => {
  const navarra = rules.jurisdictions.find((j: any) => j.code === "navarra");
  const moped = navarra.rules.find((r: any) => r.id === "NA-MOPED-EXEMPT");
  const aged = navarra.rules.find((r: any) => r.id === "NA-10Y-EXEMPT");
  assert(moped.rate === 0 && moped.filingExempt === true,
    "Los ciclomotores están exentos y no requieren autoliquidación en Navarra.");
  assert(aged.rate === 0 && aged.filingExempt === true,
    "La exención por antigüedad debe eliminar también la obligación de presentar.");
  assert(aged.when.includes(">=10 años") && aged.when.includes("no histórico") && aged.when.includes("<40000"),
    "La regla debe reflejar diez años o más, exclusión de históricos y base inferior a 40.000 €.");
  assert(engine.includes('isAtLeastYears(registration, purchase, 10) && !isHistorical && base < 40000'),
    "El motor debe aplicar el aniversario exacto de diez años y el umbral estricto de base inferior a 40.000 €.");
  assert(engine.includes('vehicleClass === "ciclomotor"') && engine.includes('ruleId = "NA-MOPED-EXEMPT"'),
    "El motor debe contemplar expresamente la exención de ciclomotores.");
});


Deno.test("Valencia no asigna cuotas fijas por cilindrada a eléctricos sin cilindrada térmica", () => {
  const branch = engine.slice(engine.indexOf('} else if (region === "comunitat-valenciana")'), engine.indexOf('if (region === "pais-vasco")'));
  assert(branch.includes('engineType === "electrico" || engineCc <= 0'),
    "Un vehículo eléctrico sin cilindrada no puede caer automáticamente en el tramo de hasta 1.500 cc.");
  assert(branch.includes('status:"review_required"') && branch.includes("no debe asignarse automáticamente"),
    "Los casos sin tramo de cilindrada jurídicamente identificable deben ir a revisión.");
});

Deno.test("Valencia deriva a revisión los vehículos históricos por la regla de antigüedades", () => {
  const branch = engine.slice(engine.indexOf('} else if (region === "comunitat-valenciana")'), engine.indexOf('if (region === "pais-vasco")'));
  assert(branch.includes("else if (isHistorical) return reply({status:\"review_required\""),
    "No debe aplicarse automáticamente el 6 % o una cuota fija cuando puede concurrir el 8 % de antigüedades.");
  assert(branch.includes("artículo 19.Dos de la Ley 19/1991"),
    "El mensaje debe identificar el criterio legal de antigüedad.");
});

Deno.test("Valencia mantiene estrictos los umbrales de 5, 12 años y 20.000 euros", () => {
  const branch = engine.slice(engine.indexOf('} else if (region === "comunitat-valenciana")'), engine.indexOf('if (region === "pais-vasco")'));
  assert(branch.includes('if (base >= 20000 || (ageAtMostFiveYears && engineCc > 2000))'),
    "El umbral de 20.000 € opera sin límite de antigüedad; el de cilindrada superior a 2.000 cc exige hasta cinco años.");
  assert(branch.includes("isOlderThanYears(registration!, purchase, 12)"),
    "La cuota de más de doce años debe reservarse a antigüedad estrictamente superior a doce años.");
});


Deno.test("Cataluña respeta el límite de 40.000 euros y los diez años para no presentar", () => {
  const branch = engine.slice(engine.indexOf('} else if (region === "cataluna")'), engine.indexOf('} else if (region === "extremadura"'));
  assert(branch.includes('isAtLeastYears(registration, purchase, 10) && !isHistorical'),
    "La no obligación de presentar requiere diez años o más y excluye vehículos históricos.");
  assert(branch.includes("preDepValue < 40000"),
    "El valor oficial sin depreciar debe ser estrictamente inferior a 40.000 euros.");
  assert(branch.includes('filingExempt = true; rate = 0; ruleId = "CT-10Y-NO-RETURN"'),
    "Solo el supuesto legal de antigüedad y valor puede suprimir la presentación.");
  assert(branch.includes('ruleId = "CT-ZERO-EMISSION"') && branch.includes("la autoliquidación sigue siendo obligatoria"),
    "El tipo cero de emisiones no debe confundirse con la no obligación de presentar.");
});

Deno.test("Baleares bloquea el conflicto entre ECO y más de 15 CVF", () => {
  const branch = engine.slice(engine.indexOf('} else if (region === "baleares")'), engine.indexOf('} else if (region === "canarias")'));
  assert(branch.includes('environmental === "eco" && isCar && cvf > 15)'),
    "Debe detectar turismos/todoterrenos ECO que superan 15 CVF.");
  assert(branch.includes('status:"review_required"') && branch.includes("concurren dos tipos específicos"),
    "No debe escoger automáticamente entre el 2 % ECO y el 8 % por potencia sin criterio preferente verificado.");
});


Deno.test("Ceuta y Melilla aplican la bonificación del 50 % a vehículos adquiridos por residentes", () => {
  const ceuta = rules.specialTerritories.find((j: any) => j.code === "ceuta");
  const melilla = rules.specialTerritories.find((j: any) => j.code === "melilla");
  for (const city of [ceuta, melilla]) {
    const bonus = city.rules.find((r: any) => r.id === "CE-ME-50-RESIDENCY-BONUS");
    assert(bonus.bonification === 0.5 && bonus.rate === 0.02,
      "La bonificación del 50 % sobre el tipo general del 4 % debe reflejar un tipo efectivo del 2 %.");
  }
  assert(engine.includes('rate = 0.02;') && engine.includes('ruleId = "CE-ME-50-RESIDENCY-BONUS"'),
    "El motor debe aplicar el tipo efectivo del 2 % en Ceuta y Melilla.");
  assert(engine.includes("art. 57 bis.3.c"),
    "El motor debe citar la bonificación legal para adquirentes residentes.");
});

Deno.test("Murcia no excluye vehículos históricos de las cuotas por más de doce años", () => {
  const murcia = rules.jurisdictions.find((j: any) => j.code === "murcia");
  assert(murcia.rules.every((r: any) => !r.when.includes("no histórico")),
    "El artículo 6.10 de Murcia no contiene una exclusión expresa de vehículos históricos.");
  const branch = engine.slice(engine.indexOf('} else if (region === "murcia"'), engine.indexOf('} else if (region === "navarra")'));
  assert(branch.includes("isOlderThanYears(registration, purchase, 12)"),
    "Murcia debe exigir antigüedad estrictamente superior a doce años.");
  assert(!branch.includes("!isHistorical"),
    "No debe añadirse una exclusión histórica que no figura en el precepto.");
});


Deno.test("Galicia usa el tipo específico del 3 % para vehículos terrestres usados", () => {
  const galicia = rules.jurisdictions.find((j: any) => j.code === "galicia");
  assert(galicia.generalRate === 0.03,
    "El catálogo de vehículos usados debe mostrar el tipo específico del 3 % de Galicia.");
  assert(engine.includes('"extremadura":0.06,"galicia":0.03'),
    "El mapa de tipos generales del motor debe reflejar el 3 % gallego.");
  assert(engine.includes('rate = 0.03; ruleId = "GA-USED-LAND-TRANSPORT"'),
    "El motor debe aplicar el 3 % específico a medios de transporte terrestre usados.");
});


Deno.test("Cantabria verifica los límites exactos de antigüedad y cilindrada", () => {
  const branch = engine.slice(engine.indexOf('} else if (region === "cantabria")'), engine.indexOf('} else if (region === "castilla-y-leon")'));
  assert(branch.includes('isOlderThanYears(registration, purchase, 10)'),
    "La cuota mínima de turismos exige superar diez años, no basta cumplir el décimo aniversario.");
  assert(branch.includes('isAtLeastYears(registration, purchase, 5)'),
    "El tramo comercial empieza al cumplir cinco años.");
  assert(branch.includes('isAtLeastYears(registration!, purchase, 8)'),
    "El tramo comercial intermedio empieza al cumplir ocho años.");
  assert(branch.includes('isOlderThanYears(registration!, purchase, 12)'),
    "El tramo comercial superior exige superar doce años.");
  assert(branch.includes('engineCc <= 999') && branch.includes('engineCc <= 1499') && branch.includes('engineCc <= 1999'),
    "Los límites de cilindrada de turismos y comerciales deben ser inclusivos en el extremo inferior.");
});

Deno.test("Cantabria no extiende las cuotas comerciales a camiones", () => {
  const branch = engine.slice(engine.indexOf('} else if (region === "cantabria")'), engine.indexOf('} else if (region === "castilla-y-leon")'));
  assert(branch.includes('vehicleClass === "comercial"') && !branch.includes('vehicleClass === "camion"'),
    "La tabla de cuotas comerciales excluye expresamente camiones.");
});

Deno.test("Cantabria aplica las cuotas del primer año de motocicletas en los límites legales", () => {
  const branch = engine.slice(engine.indexOf('} else if (region === "cantabria")'), engine.indexOf('} else if (region === "castilla-y-leon")'));
  const gasoline = [[50,48],[75,60],[125,84],[150,90],[200,102],[250,120],[350,168],[450,210],[550,234],[750,384],[1000,576],[1200,726]];
  const electric = [[2,66],[4,90],[6,120],[9,150],[12,180],[15,210],[20,240],[25,270],[30,342],[40,510],[55,720],[75,870],[90,1107]];
  for (const [cc,fee] of gasoline) {
    assert(branch.includes(`[${cc},${fee}]`), `Falta el tramo de gasolina ${cc} cc / ${fee} €.`);
  }
  for (const [kw,fee] of electric) {
    assert(branch.includes(`[${kw},${fee}]`), `Falta el tramo eléctrico ${kw} kW / ${fee} €.`);
  }
  assert(branch.includes('!isAtLeastYears(registration, purchase, 1)'),
    "La cuota especial solo se aplica antes de cumplir el primer aniversario de matriculación.");
});

 
Deno.test("Asturias aplica el 8 % solo por encima de 15 CVF", () => {
  const asturias = rules.jurisdictions.find((j: any) => j.code === "asturias");
  assert(asturias.generalRate === 0.04, "El tipo general asturiano debe ser del 4 %.");
  assert(asturias.rules.find((r: any) => r.id === "AS-CVF-OVER-15")?.rate === 0.08,
    "El tipo incrementado debe ser del 8 %.");
  const branch = engine.slice(engine.indexOf('region === "asturias"'), engine.indexOf('region === "baleares"'));
  assert(branch.includes("cvf > 15"), "El 8 % debe aplicarse estrictamente por encima de 15 CVF.");
  assert(branch.includes("cvf <= 0"), "Si falta la potencia fiscal, el motor debe pedir revisión.");
});

Deno.test("Galicia respeta el umbral exacto de quince años y las cuotas fijas", () => {
  const branch = engine.slice(engine.indexOf('region === "galicia"'), engine.indexOf('region === "murcia"'));
  assert(branch.includes('environmental === "cero"') && branch.includes("rate = 0"),
    "Los vehículos de cero emisiones deben aplicar el tipo del 0 %.");
  assert(branch.includes("isAtLeastYears(registration, purchase, 15)"),
    "La cuota fija debe empezar al cumplir quince años.");
  assert(branch.includes("engineCc <= 1199") && branch.includes("fixed = 22"),
    "Hasta 1.199 cc corresponde la cuota de 22 €.");
  assert(branch.includes("engineCc <= 1599") && branch.includes("fixed = 38"),
    "De 1.200 a 1.599 cc corresponde la cuota de 38 €.");
});

Deno.test("Álava, Bizkaia y Gipuzkoa mantienen el 4 % general y la excepción vizcaína condicionada", () => {
  const pv = rules.jurisdictions.find((j: any) => j.code === "pais-vasco");
  assert(pv.generalRate === 0.04, "El tipo general foral debe ser del 4 %.");
  for (const territory of pv.foralTerritories) {
    assert(territory.rate === 0.04, `El tipo general de ${territory.name} debe ser del 4 %.`);
  }
  const bizkaia = pv.foralTerritories.find((t: any) => t.code === "bizkaia");
  assert(bizkaia.rules.find((r: any) => r.id === "BI-VEHICLE-SCRAP-RESELLER-0")?.rate === 0,
    "Bizkaia debe documentar la regla condicionada del 0 %.");
  const branch = engine.slice(engine.indexOf('if (region === "pais-vasco")'), engine.indexOf('if (region === "ceuta"'));
  assert(branch.includes('foralTerritory === "bizkaia" && buyerRevender && endOfLife && economicActivity'),
    "La excepción de Bizkaia exige revendedor, fin de vida útil y afectación económica.");
  assert(branch.includes("buyerCannotApplyREBU"), "La regla debe comprobar además la imposibilidad de aplicar REBU.");
});

 
Deno.test("Exención provisional de revendedores exige destino real de reventa y plazo de un año", () => {
  assert(engine.includes("const buyerForResale = input.buyerForResale === true"),
    "El motor debe recibir una confirmación expresa del destino de reventa.");
  assert(engine.includes("buyerForResale && (!buyerRevender || endOfLife || vehicleClass === \"otro\" || engineType === \"otro\")"),
    "La exención debe rechazar contradicciones, achatarramiento y clasificaciones ambiguas de vehículo o motor.");
  assert(engine.includes("engineType !== \"otro\""),
    "La exención no debe aplicarse automáticamente si el tipo de motor requiere clasificación manual.");
  assert(engine.includes('!filingExempt && buyerRevender && buyerForResale && !endOfLife'),
    "La exención solo se aplica a revendedores habituales que compran para revender.");
  assert(engine.includes('ruleId = "USED-VEHICLE-RESELLER-RESALE-1Y"'),
    "Debe quedar identificado el beneficio fiscal provisional.");
  assert(engine.includes("dentro del año siguiente a la adquisición"),
    "Debe advertirse del plazo de un año para acreditar la reventa.");
  assert(engine.includes("art. 69.Uno.B.18") && engine.includes("art. 58.21")
    && engine.includes("art. 41.I.B.19") && engine.includes("art. 35.I.B.17")
    && engine.includes("art. 45.I.B.17"),
    "Deben documentarse las bases legales estatal, forales y navarra.");
  assert(engine.includes("resaleDeadlineMonths:12"),
    "La respuesta debe identificar el plazo legal de un año.");
  assert(engine.includes("filingRequired:true") && engine.includes("filingExempt:false")
    && engine.includes("status:\"calculated\""),
    "La exención provisional no debe confundirse con la ausencia de obligación formal de presentar.");
  const shared = rules.sharedExemptions.find((r: any) => r.id === "USED-VEHICLE-RESELLER-RESALE-1Y");
  assert(shared.effect.includes("Exención provisional") && shared.legalBasis.bizkaia.includes("art. 58.21"),
    "El catálogo debe documentar el carácter provisional y las normas forales.");
});

Deno.test("Cantabria limita la tabla de primer año a gasolina y eléctricos", () => {
  assert(engine.includes('engineType === "electrico"'), "Debe conservarse la tabla específica de eléctricos.");
  assert(engine.includes('else if (engineType === "gasolina")'), "La tabla por cilindrada solo se aplica a gasolina.");
  assert(engine.includes("La tabla específica de Cantabria para el primer año solo permite clasificar automáticamente motores de gasolina y eléctricos."),
    "Las demás tecnologías deben quedar en revisión manual.");
});

Deno.test("La clase tributaria invalida la selección BOE del navegador", async () => {
  const uiUrl = new URL("../../../../calculadora-premium.js", import.meta.url);
  const ui = await Deno.readTextFile(uiUrl);
  assert(ui.includes("itp-clase-premium"), "Cambiar la clase tributaria debe invalidar la selección BOE.");
});


Deno.test("Comunitat Valenciana aplica el 8 % por valor de 20.000 € sin exigir antigüedad máxima de cinco años", () => {
  assert(engine.includes('if (base >= 20000 || (ageAtMostFiveYears && engineCc > 2000))'),
    "El umbral de valor igual o superior a 20.000 € debe activar el 8 % con independencia de la antigüedad.");
  assert(engine.includes("valor igual o superior a 20.000 € con independencia de la antigüedad"),
    "La explicación legal debe distinguir el umbral de valor del requisito de antigüedad aplicable a cilindrada.");
  assert(engine.includes('VC-HIGH-20K-OR-5Y-2000CC'),
    "La regla debe identificar separadamente los dos supuestos del tipo incrementado.");
});
