import { assertEquals, assertThrows } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { calculateCataloniaITP } from "../cataluna-itp.ts";
const base = {base:700000,propertyValue:700000,eligibleBuyerShare:1,date:"2026-12-11",use:"other",profile:"none",age:0};
Deno.test("Cataluña general 600000 = 60000",()=>assertEquals(calculateCataloniaITP({...base,base:600000,propertyValue:600000}).tax,60000));
Deno.test("Cataluña general 700000 = 71000",()=>assertEquals(calculateCataloniaITP(base).tax,71000));
Deno.test("Cataluña general 900000 = 93000",()=>assertEquals(calculateCataloniaITP({...base,base:900000,propertyValue:900000}).tax,93000));
Deno.test("Cataluña general 1500000 = 165000",()=>assertEquals(calculateCataloniaITP({...base,base:1500000,propertyValue:1500000}).tax,165000));
Deno.test("Cataluña general 1600000 = 178000",()=>assertEquals(calculateCataloniaITP({...base,base:1600000,propertyValue:1600000}).tax,178000));
Deno.test("Compra del 50 %: escala sobre valor total y cuota proporcional",()=>assertEquals(calculateCataloniaITP({...base,base:350000,propertyValue:700000}).tax,35500.5));
Deno.test("Joven de 35 años y renta elegible: 5 %",()=>assertEquals(calculateCataloniaITP({...base,base:200000,propertyValue:200000,use:"habitual",profile:"under36",age:35,cataloniaIncome:36000,cataloniaAllBuyers:true,cataloniaResidenceCommitment:true}).tax,10000));
Deno.test("Joven de 36 años no obtiene 5 %",()=>assertEquals(calculateCataloniaITP({...base,base:200000,propertyValue:200000,use:"habitual",profile:"under36",age:36,cataloniaIncome:36000,cataloniaAllBuyers:true,cataloniaResidenceCommitment:true}).tax,20000));
Deno.test("Renta superior no obtiene tipo joven",()=>assertEquals(calculateCataloniaITP({...base,base:200000,propertyValue:200000,use:"habitual",profile:"under36",age:30,cataloniaIncome:36001,cataloniaAllBuyers:true,cataloniaResidenceCommitment:true}).tax,20000));
Deno.test("VPO acreditada 7 %",()=>assertEquals(Math.round(calculateCataloniaITP({...base,base:100000,propertyValue:100000,use:"habitual",profile:"vpo",cataloniaVpoProof:true,cataloniaResidenceCommitment:true}).tax*100)/100,7000));
Deno.test("TGT 20 % solo participación declarada",()=>assertEquals(calculateCataloniaITP({...base,base:200000,propertyValue:200000,use:"other",cataloniaLargeHolder:true,cataloniaLargeHolderShare:50,cataloniaOwnedHomes:11,cataloniaHolderHabitualExcluded:true,cataloniaHolderExclusionsClear:true}).tax,30000));
Deno.test("Edificio entero mixto requiere revisión",()=>{assertThrows(()=>calculateCataloniaITP({...base,cataloniaWholeBuilding:true,cataloniaMixedUse:true}));});
Deno.test("Base superior al valor total se rechaza",()=>{assertThrows(()=>calculateCataloniaITP({...base,base:800000,propertyValue:700000}));});

Deno.test("Rural no se concede sin catálogo oficial integrado",()=>{assertThrows(()=>calculateCataloniaITP({...base,base:100000,propertyValue:100000,use:"habitual",profile:"none",cataloniaRuralType:"rural",cataloniaRuralVerified:true,cataloniaRuralFamily:true,cataloniaRuralSchooling:true,cataloniaIncome:30000,cataloniaResidenceCommitment:true}));});

Deno.test("Joven de 32 años cumple límite histórico hasta 26-06-2025",()=>assertEquals(calculateCataloniaITP({...base,base:100000,propertyValue:100000,date:"2025-06-26",use:"habitual",profile:"under36",age:32,cataloniaIncome:30000,cataloniaAllBuyers:true,cataloniaResidenceCommitment:true}).tax,5000));
Deno.test("Joven de 33 años no cumple límite histórico",()=>assertEquals(calculateCataloniaITP({...base,base:100000,propertyValue:100000,date:"2025-06-26",use:"habitual",profile:"under36",age:33,cataloniaIncome:30000,cataloniaAllBuyers:true,cataloniaResidenceCommitment:true}).tax,10000));
Deno.test("Gran tenedor: 20 % solo desde 27-06-2025",()=>assertEquals(calculateCataloniaITP({...base,base:100000,propertyValue:100000,date:"2025-06-26",use:"other",cataloniaLargeHolder:true,cataloniaLargeHolderShare:100}).tax,10000));
Deno.test("Familia numerosa con un hijo adicional: límite 50.000 € desde 2023",()=>assertEquals(calculateCataloniaITP({...base,base:100000,propertyValue:100000,use:"habitual",profile:"family",cataloniaIncome:50000,cataloniaExtraChildren:1,cataloniaFamilyTitle:true,cataloniaAllBuyers:true,cataloniaResidenceCommitment:true}).tax,5000));

Deno.test("Gran tenedor no aplica 20 % si destina la compra a vivienda habitual",()=>assertEquals(calculateCataloniaITP({...base,base:100000,propertyValue:100000,use:"habitual",cataloniaLargeHolder:true,cataloniaLargeHolderShare:100}).tax,10000));
Deno.test("Edificio entero destinado a vivienda habitual exige revisión de excepción",()=>{assertThrows(()=>calculateCataloniaITP({...base,base:200000,propertyValue:200000,use:"habitual",cataloniaWholeBuilding:true}));});

Deno.test("Víctima de violencia machista con prueba, cambio causal y renta válida: 5 %",()=>assertEquals(calculateCataloniaITP({...base,base:100000,propertyValue:100000,use:"habitual",profile:"cataloniaVawg",cataloniaIncome:36000,cataloniaVawgChange:true,cataloniaVawgProof:true,cataloniaAllBuyers:true,cataloniaResidenceCommitment:true}).tax,5000));

Deno.test("Gran tenedor se bloquea si no acredita umbral legal",()=>{assertThrows(()=>calculateCataloniaITP({...base,base:100000,propertyValue:100000,use:"other",cataloniaLargeHolder:true,cataloniaLargeHolderShare:100,cataloniaOwnedHomes:10,cataloniaOwnedSurface:1500,cataloniaTensionedUnits:4,cataloniaTensionedSameZone:4,cataloniaHolderHabitualExcluded:true,cataloniaHolderExclusionsClear:true}));});
Deno.test("Desde 14-07-2026 se suman zonas tensionadas distintas",()=>assertEquals(calculateCataloniaITP({...base,base:100000,propertyValue:100000,use:"other",cataloniaLargeHolder:true,cataloniaLargeHolderShare:100,cataloniaOwnedHomes:0,cataloniaOwnedSurface:0,cataloniaTensionedUnits:5,cataloniaTensionedSameZone:0,cataloniaHolderHabitualExcluded:true,cataloniaHolderExclusionsClear:true}).tax,20000));
Deno.test("Hasta 13-07-2026 no se suman zonas distintas",()=>{assertThrows(()=>calculateCataloniaITP({...base,base:100000,propertyValue:100000,date:"2026-07-13",use:"other",cataloniaLargeHolder:true,cataloniaLargeHolderShare:100,cataloniaOwnedHomes:0,cataloniaOwnedSurface:0,cataloniaTensionedUnits:5,cataloniaTensionedSameZone:4,cataloniaHolderHabitualExcluded:true,cataloniaHolderExclusionsClear:true}));});
