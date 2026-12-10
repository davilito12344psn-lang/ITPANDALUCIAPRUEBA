import { assertEquals, assertThrows } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { calculateCataloniaITP } from "../cataluna-itp.ts";
const base = {base:700000,propertyValue:700000,eligibleBuyerShare:1,date:"2026-12-11",use:"other",profile:"none",age:0};
Deno.test("Cataluña general 600000 = 60000",()=>assertEquals(calculateCataloniaITP({...base,base:600000,propertyValue:600000}).tax,60000));
Deno.test("Cataluña general 700000 = 71000",()=>assertEquals(calculateCataloniaITP(base).tax,71000));
Deno.test("Cataluña general 900000 = 93000",()=>assertEquals(calculateCataloniaITP({...base,base:900000,propertyValue:900000}).tax,93000));
Deno.test("Cataluña general 1500000 = 165000",()=>assertEquals(calculateCataloniaITP({...base,base:1500000,propertyValue:1500000}).tax,165000));
Deno.test("Cataluña general 1600000 = 178000",()=>assertEquals(calculateCataloniaITP({...base,base:1600000,propertyValue:1600000}).tax,178000));
Deno.test("Compra del 50 %: escala sobre valor total y cuota proporcional",()=>assertEquals(calculateCataloniaITP({...base,base:350000,propertyValue:700000}).tax,35500));
Deno.test("Joven de 35 años y renta elegible: 5 %",()=>assertEquals(calculateCataloniaITP({...base,base:200000,propertyValue:200000,use:"habitual",profile:"under36",age:35,cataloniaIncome:36000,cataloniaAllBuyers:true,cataloniaResidenceCommitment:true}).tax,10000));
Deno.test("Joven de 36 años no obtiene 5 %",()=>assertEquals(calculateCataloniaITP({...base,base:200000,propertyValue:200000,use:"habitual",profile:"under36",age:36,cataloniaIncome:36000,cataloniaAllBuyers:true,cataloniaResidenceCommitment:true}).tax,20000));
Deno.test("Renta superior no obtiene tipo joven",()=>assertEquals(calculateCataloniaITP({...base,base:200000,propertyValue:200000,use:"habitual",profile:"under36",age:30,cataloniaIncome:36001,cataloniaAllBuyers:true,cataloniaResidenceCommitment:true}).tax,20000));
Deno.test("VPO acreditada 7 %",()=>assertEquals(Math.round(calculateCataloniaITP({...base,base:100000,propertyValue:100000,use:"habitual",profile:"vpo",cataloniaVpoProof:true,cataloniaResidenceCommitment:true}).tax*100)/100,7000));
Deno.test("TGT 20 % solo participación declarada",()=>assertEquals(calculateCataloniaITP({...base,base:200000,propertyValue:200000,use:"other",cataloniaLargeHolder:true,cataloniaLargeHolderShare:50}).tax,30000));
Deno.test("Edificio entero mixto requiere revisión",()=>{assertThrows(()=>calculateCataloniaITP({...base,cataloniaWholeBuilding:true,cataloniaMixedUse:true}));});
Deno.test("Base superior al valor total se rechaza",()=>{assertThrows(()=>calculateCataloniaITP({...base,base:800000,propertyValue:700000}));});

Deno.test("Rural no se concede sin catálogo oficial integrado",()=>{assertThrows(()=>calculateCataloniaITP({...base,base:100000,propertyValue:100000,use:"habitual",profile:"none",cataloniaRuralType:"rural",cataloniaRuralVerified:true,cataloniaRuralFamily:true,cataloniaRuralSchooling:true,cataloniaIncome:30000,cataloniaResidenceCommitment:true}));});
