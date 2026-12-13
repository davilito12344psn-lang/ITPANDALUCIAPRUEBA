import test from "node:test";
import assert from "node:assert/strict";
import { calculateCylTpo2026, calculateCylAjd2026, validateCylAcquisitionShape, expectedCylIncomeTaxYear } from "../supabase/functions/_shared/cyl-housing-rules.mjs";
const base = { accrualDate:"2026-12-11", base:250000, totalPropertyValue:250000, use:"habitual", residenceCommitment:true, incomeAfterMinimums:30000, incomeTaxYear:2025, buyers:[{age:40,firstHome:false}] };
const verifiedRural = { requested:true, verified:true, source:"official-catalog", sourceUrl:"https://tributos.jcyl.es/web/es/beneficios-fiscales/vigente-desde-01012026.html", catalogVersion:"jcyl-2026-v1", catalogSha256:"a".repeat(64), validFrom:"2026-01-01", validTo:"2026-12-30", locationId:"09001", locationType:"municipality", eligible:true, population:1000, distanceKmToProvinceCapital:50 };
test("TPO general hasta 250.000 al 8 %",()=>assert.equal(calculateCylTpo2026({...base,use:"other"}).tax,20000));
test("TPO escala supera 250.000: 8 % + 10 % exceso",()=>assert.equal(calculateCylTpo2026({...base,use:"other",base:300000,totalPropertyValue:300000}).tax,25000));
test("jovenes: todos <36 y primera vivienda => 4 %",()=>assert.equal(calculateCylTpo2026({...base,buyers:[{age:35,firstHome:true},{age:22,firstHome:true}]}).tax,10000));
test("no aplica tipo joven si un cotitular tiene 36",()=>assert.equal(calculateCylTpo2026({...base,buyers:[{age:35,firstHome:true},{age:36,firstHome:true}]}).rate,.08));
test("familia numerosa con renta sobre limite no obtiene 4 %",()=>assert.equal(calculateCylTpo2026({...base,familyNumerosa:true,familyTitleVerified:true,familyMembersAboveMinimum:0,incomeAfterMinimums:37801}).rate,.08));
test("discapacidad requiere acreditacion",()=>assert.equal(calculateCylTpo2026({...base,disability65:true,disabilityProofVerified:false}).rate,.08));
test("rural no se activa con declaracion del cliente",()=>assert.notEqual(calculateCylTpo2026({...base,base:100000,totalPropertyValue:149999,buyers:[{age:35,firstHome:true}],ruralLocation:{...verifiedRural,verified:false}}).benefit,"rural-young-0.01"));
test("rural verificado con limites activa 0,01 %",()=>assert.equal(calculateCylTpo2026({...base,base:100000,totalPropertyValue:149999,buyers:[{age:35,firstHome:true}],ruralLocation:{...verifiedRural}}).rate,.0001));
test("rural no se activa si la lista oficial clasifica la localidad como excluida",()=>assert.equal(calculateCylTpo2026({...base,base:100000,totalPropertyValue:149999,buyers:[{age:35,firstHome:true}],ruralLocation:{...verifiedRural,eligible:false,population:3001,distanceKmToProvinceCapital:29.9}}).code,"RURAL_CATALOG_UNVERIFIED"));
test("rural admite el límite ampliado de renta de familia numerosa del artículo 28.2.a",()=>assert.equal(calculateCylTpo2026({...base,base:100000,totalPropertyValue:149999,familyNumerosa:true,familyTitleVerified:true,familyMembersAboveMinimum:1,incomeAfterMinimums:40000,buyers:[{age:35,firstHome:true}],ruralLocation:{...verifiedRural}}).benefit,"rural-young-0.01"));
test("rural no se aplica si falta renta acreditada aunque el municipio esté validado",()=>assert.equal(calculateCylTpo2026({...base,base:100000,totalPropertyValue:149999,incomeAfterMinimums:Number.NaN,buyers:[{age:35,firstHome:true}],ruralLocation:{...verifiedRural}}).benefit,"general"));
test("rural no se activa con catálogo fuera de vigencia",()=>assert.equal(calculateCylTpo2026({...base,base:100000,totalPropertyValue:149999,buyers:[{age:35,firstHome:true}],ruralLocation:{...verifiedRural,validTo:"2026-12-10"}}).code,"RURAL_CATALOG_UNVERIFIED"));
test("rural rechaza la versión 2026 desde el devengo 31-12-2026",()=>assert.equal(calculateCylTpo2026({...base,accrualDate:"2026-12-31",base:100000,totalPropertyValue:149999,buyers:[{age:35,firstHome:true}],ruralLocation:{...verifiedRural}}).code,"RURAL_CATALOG_UNVERIFIED"));
test("rural no se activa sin hash SHA-256 del documento oficial",()=>assert.equal(calculateCylTpo2026({...base,base:100000,totalPropertyValue:149999,buyers:[{age:35,firstHome:true}],ruralLocation:{...verifiedRural,catalogSha256:"sin-hash"}}).code,"RURAL_CATALOG_UNVERIFIED"));
test("rural no se activa si el registro no identifica municipio o EATIM",()=>assert.equal(calculateCylTpo2026({...base,base:100000,totalPropertyValue:149999,buyers:[{age:35,firstHome:true}],ruralLocation:{...verifiedRural,locationType:"province"}}).code,"RURAL_CATALOG_UNVERIFIED"));
test("rural no se activa si falta la URL de la fuente oficial",()=>assert.equal(calculateCylTpo2026({...base,base:100000,totalPropertyValue:149999,buyers:[{age:35,firstHome:true}],ruralLocation:{...verifiedRural,sourceUrl:"https://example.invalid"}}).code,"RURAL_CATALOG_UNVERIFIED"));
test("AJD general 1,5 %",()=>assert.equal(calculateCylAjd2026({accrualDate:"2026-12-11",base:100000,subjectToAjd:true,exempt:false,use:"other"}).tax,1500));
test("AJD reducido 0,5 % para joven elegible",()=>assert.equal(calculateCylAjd2026({accrualDate:"2026-12-11",base:100000,subjectToAjd:true,exempt:false,use:"habitual",incomeAfterMinimums:30000,incomeTaxYear:2025,residenceCommitment:true,buyers:[{age:35,firstHome:true}]}).tax,500));
test("AJD no sujeto no calcula",()=>assert.equal(calculateCylAjd2026({accrualDate:"2026-12-11",base:100000,subjectToAjd:false,use:"habitual"}).status,"review"));
test("devengo 2027 no usa tarifas 2026",()=>assert.equal(calculateCylTpo2026({...base,accrualDate:"2027-01-01"}).status,"review"));

test("rechaza fecha imposible de 2026",()=>assert.equal(calculateCylTpo2026({...base,accrualDate:"2026-02-31"}).status,"review"));
test("rechaza formato de fecha no ISO",()=>assert.equal(calculateCylTpo2026({...base,accrualDate:"11/12/2026"}).status,"review"));
test("acepta el último día válido del ejercicio 2026",()=>assert.equal(calculateCylTpo2026({...base,accrualDate:"2026-12-31"}).status,"calculated"));

test("familia numerosa no exige primera vivienda, pero sí título y renta",()=>{
 const r=calculateCylTpo2026({...base,buyers:[{age:42,firstHome:false}],familyNumerosa:true,familyTitleVerified:true,familyMembersAboveMinimum:0});
 assert.equal(r.rate,.04);
});
test("discapacidad acreditada no exige primera vivienda",()=>{
 const r=calculateCylTpo2026({...base,buyers:[{age:42,firstHome:false}],disability65:true,disabilityProofVerified:true});
 assert.equal(r.rate,.04);
});
test("joven menor de 36 requiere primera vivienda para el 4 %",()=>{
 const r=calculateCylTpo2026({...base,buyers:[{age:35,firstHome:false}]});
 assert.equal(r.rate,.08);
});
test("rural 0,01 % exige primera vivienda de todos los adquirentes menores de 36",()=>{
 const r=calculateCylTpo2026({...base,base:100000,totalPropertyValue:149999,buyers:[{age:35,firstHome:false}],ruralLocation:{...verifiedRural}});
 assert.equal(r.rate,.08);
});
test("VPO exige certificado y primera vivienda",()=>{
 const withoutProof=calculateCylTpo2026({...base,vpo:true,vpoCertificateVerified:false,buyers:[{age:42,firstHome:true}]});
 const withProof=calculateCylTpo2026({...base,vpo:true,vpoCertificateVerified:true,buyers:[{age:42,firstHome:true}]});
 assert.equal(withoutProof.rate,.08);
 assert.equal(withProof.rate,.04);
});
test("AJD familia numerosa puede aplicar 0,5 % sin primera vivienda",()=>{
 const r=calculateCylAjd2026({accrualDate:"2026-12-11",base:100000,subjectToAjd:true,exempt:false,use:"habitual",incomeAfterMinimums:30000,incomeTaxYear:2025,familyNumerosa:true,familyTitleVerified:true,familyMembersAboveMinimum:0,residenceCommitment:true,buyers:[{age:42,firstHome:false}]});
 assert.equal(r.rate,.005);
});

test("compra parcial: calcula sobre la base de la participación adquirida",()=>{
 const r=calculateCylTpo2026({...base,use:"other",base:50000,totalPropertyValue:100000});
 assert.equal(r.tax,4000);
 assert.equal(r.base,50000);
});
test("familia numerosa con titularidad previa sin venta dentro de un año aplica tipo general",()=>{
 const r=calculateCylTpo2026({...base,familyNumerosa:true,familyTitleVerified:true,familyMembersAboveMinimum:0,priorHomeOwned:true,priorHomeSoldWithinOneYear:false});
 assert.equal(r.status,"calculated");
 assert.equal(r.rate,.08);
 assert.equal(r.benefit,"general");
 assert.match(r.reason,/venta de la vivienda anterior/);
});
test("familia numerosa rechaza contador de miembros adicional no entero",()=>{
 const r=calculateCylTpo2026({...base,familyNumerosa:true,familyTitleVerified:true,familyMembersAboveMinimum:1.5});
 assert.equal(r.code,"FAMILY_COUNT_INVALID");
});
test("AJD familia numerosa exige vender vivienda previa si existía",()=>{
 const r=calculateCylAjd2026({accrualDate:"2026-12-11",base:100000,subjectToAjd:true,exempt:false,use:"habitual",incomeAfterMinimums:30000,incomeTaxYear:2025,familyNumerosa:true,familyTitleVerified:true,familyMembersAboveMinimum:0,priorHomeOwned:true,priorHomeSoldWithinOneYear:false,buyers:[{age:42,firstHome:false}]});
 assert.equal(r.rate,.015);
});

test("AJD rural aplica 0,01 % solo con catálogo oficial vigente y primera vivienda",()=>{
  const r=calculateCylAjd2026({accrualDate:"2026-12-11",base:100000,totalPropertyValue:149999,subjectToAjd:true,exempt:false,use:"habitual",incomeAfterMinimums:30000,incomeTaxYear:2025,residenceCommitment:true,buyers:[{age:35,firstHome:true}],ruralLocation:{...verifiedRural}});
  assert.equal(r.rate,.0001);
});
test("AJD rural 0,01 % exige primera vivienda de todos los adquirentes menores de 36",()=>{
 const r=calculateCylAjd2026({accrualDate:"2026-12-11",base:100000,totalPropertyValue:149999,subjectToAjd:true,exempt:false,use:"habitual",incomeAfterMinimums:30000,incomeTaxYear:2025,residenceCommitment:true,buyers:[{age:35,firstHome:false}],ruralLocation:{...verifiedRural,distanceKmToProvinceCapital:45}});
 assert.equal(r.rate,.015);
});
test("AJD rural no se aplica sin compromiso de residencia habitual",()=>{
 const r=calculateCylAjd2026({accrualDate:"2026-12-11",base:100000,totalPropertyValue:149999,subjectToAjd:true,exempt:false,use:"habitual",incomeAfterMinimums:30000,incomeTaxYear:2025,residenceCommitment:false,buyers:[{age:35,firstHome:true}],ruralLocation:{...verifiedRural}});
 assert.equal(r.rate,.015);
});
test("AJD VPO requiere certificado, primera vivienda y no exención",()=>{
 const r=calculateCylAjd2026({accrualDate:"2026-12-11",base:100000,subjectToAjd:true,exempt:false,use:"habitual",incomeAfterMinimums:30000,incomeTaxYear:2025,residenceCommitment:true,vpo:true,vpoCertificateVerified:true,buyers:[{age:45,firstHome:true}]});
 assert.equal(r.rate,.005);
});

test("AJD por renuncia a exención IVA aplica 2 %",()=>{
 const r=calculateCylAjd2026({accrualDate:"2026-12-11",base:100000,subjectToAjd:true,exempt:false,waiverOfVatExemption:true});
 assert.equal(r.rate,.02);
 assert.equal(r.tax,2000);
});
test("AJD rural no se activa con datos territoriales no verificados",()=>{
 const r=calculateCylAjd2026({accrualDate:"2026-12-11",base:100000,totalPropertyValue:149999,subjectToAjd:true,exempt:false,use:"habitual",incomeAfterMinimums:30000,incomeTaxYear:2025,residenceCommitment:true,buyers:[{age:35,firstHome:false}],ruralLocation:{requested:true,verified:false,source:"unverified"}});
 assert.equal(r.status,"review");
 assert.equal(r.code,"RURAL_CATALOG_UNVERIFIED");
});

test("validación de adquisición acepta participación parcial con anejo conjunto",()=>{
 const r=validateCylAcquisitionShape({acquiredSharePercent:50,annexesStatus:"same-deed",eligibleBuyerShare:1,profile:"family"});
 assert.equal(r.status,"valid");
});
test("validación de adquisición rechaza participación fuera de rango",()=>{
 const r=validateCylAcquisitionShape({acquiredSharePercent:101,annexesStatus:"none",eligibleBuyerShare:1,profile:"none"});
 assert.equal(r.code,"INVALID_ACQUIRED_SHARE");
});
test("validación de adquisición bloquea anejos sin clasificar",()=>{
 const r=validateCylAcquisitionShape({acquiredSharePercent:100,annexesStatus:"unknown",eligibleBuyerShare:1,profile:"none"});
 assert.equal(r.code,"ANNEXES_STATUS_REQUIRED");
});
test("beneficio personal no se extiende a adquirentes con porcentajes distintos",()=>{
 const r=validateCylAcquisitionShape({acquiredSharePercent:50,annexesStatus:"none",eligibleBuyerShare:.5,profile:"family"});
 assert.equal(r.code,"MIXED_BUYER_SHARES");
});

test("ejercicio IRPF de referencia cambia tras el cierre de campaña",()=>{
 assert.equal(expectedCylIncomeTaxYear("2026-06-30"),2024);
 assert.equal(expectedCylIncomeTaxYear("2026-07-01"),2025);
});
test("rechaza ejercicio IRPF cuya campaña no había concluido al devengo",()=>{
 const r=calculateCylTpo2026({...base,accrualDate:"2026-06-30",incomeTaxYear:2025,familyNumerosa:true,familyTitleVerified:true,familyMembersAboveMinimum:0});
 assert.equal(r.code,"INCOME_YEAR_MISMATCH");
});
test("acepta el IRPF 2024 para devengos hasta el 30 de junio de 2026",()=>{
 const r=calculateCylTpo2026({...base,accrualDate:"2026-06-30",incomeTaxYear:2024,buyers:[{age:40,firstHome:false}]});
 assert.equal(r.status,"calculated");
});

test("límite general de renta de 31.500 € incluido",()=>{
 const r=calculateCylTpo2026({...base,buyers:[{age:35,firstHome:true}],incomeAfterMinimums:31500});
 assert.equal(r.rate,.04);
});
test("renta general de 31.500,01 € excluye el tipo joven",()=>{
 const r=calculateCylTpo2026({...base,buyers:[{age:35,firstHome:true}],incomeAfterMinimums:31500.01});
 assert.equal(r.rate,.08);
});
test("familia numerosa con un miembro adicional: límite 43.800 €",()=>{
 const r=calculateCylTpo2026({...base,buyers:[{age:42,firstHome:false}],familyNumerosa:true,familyTitleVerified:true,familyMembersAboveMinimum:1,incomeAfterMinimums:43800});
 assert.equal(r.rate,.04);
});
test("familia numerosa con un miembro adicional supera el límite a 43.800,01 €",()=>{
 const r=calculateCylTpo2026({...base,buyers:[{age:42,firstHome:false}],familyNumerosa:true,familyTitleVerified:true,familyMembersAboveMinimum:1,incomeAfterMinimums:43800.01});
 assert.equal(r.rate,.08);
});


test("TPO habitual sin renta acreditada mantiene tipo general sin conceder reducciones", () => {
  const result = calculateCylTpo2026({
    ...base, incomeAfterMinimums: Number.NaN, familyNumerosa: false,
    buyers: [{ age: 30, firstHome: true }],
  });
  assert.equal(result.rate, .08);
  assert.equal(result.benefit, "general");
});

test("AJD habitual sin renta acreditada mantiene tipo general", () => {
  const result = calculateCylAjd2026({
    ...base, subjectToAjd: true, incomeAfterMinimums: Number.NaN,
    buyers: [{ age: 30, firstHome: true }],
  });
  assert.equal(result.rate, .015);
  assert.equal(result.benefit, "general");
});

test("AJD habitual con renta superior al límite mantiene tipo general", () => {
  const result = calculateCylAjd2026({
    ...base, subjectToAjd: true, incomeAfterMinimums: 50000,
    buyers: [{ age: 30, firstHome: true }],
  });
  assert.equal(result.rate, .015);
  assert.equal(result.benefit, "general");
});


test("familia sin título verificado no obtiene el límite de renta ampliado",()=>{
 const r=calculateCylTpo2026({...base,buyers:[{age:35,firstHome:true}],familyNumerosa:true,familyTitleVerified:false,familyMembersAboveMinimum:2,incomeAfterMinimums:35000});
 assert.equal(r.rate,.08);
});


test("familia numerosa con adquirente menor de 36 exige primera vivienda de todos",()=>{
 const r=calculateCylTpo2026({...base,familyNumerosa:true,familyTitleVerified:true,familyMembersAboveMinimum:0,buyers:[{age:35,firstHome:false}],incomeAfterMinimums:30000});
 assert.equal(r.rate,.08);
});
test("familia numerosa con todos los adquirentes mayores de 36 no exige primera vivienda",()=>{
 const r=calculateCylTpo2026({...base,familyNumerosa:true,familyTitleVerified:true,familyMembersAboveMinimum:0,buyers:[{age:42,firstHome:false}],incomeAfterMinimums:30000});
 assert.equal(r.rate,.04);
});
test("discapacidad con adquirente menor de 36 exige primera vivienda",()=>{
 const r=calculateCylTpo2026({...base,disability65:true,disabilityProofVerified:true,buyers:[{age:35,firstHome:false}],incomeAfterMinimums:30000});
 assert.equal(r.rate,.08);
});
