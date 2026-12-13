export type SociedadesInput={accountingResult:number;increases:number;decreases:number;reserve:number;losses:number;turnover:number;months:number;rateType:"general"|"micro"|"small"|"new"|"manual";manualRate?:number;credits:number;withheld:number;installments:number};
export function calculateSociedades(x:SociedadesInput){
 const preBase=Math.round((x.accountingResult+x.increases-x.decreases)*100)/100;
 if(x.reserve>Math.max(0,preBase))throw new Error("La reserva aplicada no puede superar la base previa positiva.");
 const afterReserve=Math.max(0,preBase-x.reserve);
 const binLimitPercent=x.turnover>=60000000?.25:x.turnover>=20000000?.50:.70;
 const binMinimum=1000000*(x.months/12);
 const binLimit=Math.min(afterReserve,Math.max(binMinimum,preBase*binLimitPercent));
 if(x.losses>binLimit)throw new Error("La compensación de BIN supera el límite estimado de "+(binLimitPercent*100)+" % con mínimo de "+binMinimum.toLocaleString("es-ES")+" €. Revisa las excepciones legales.");
 const taxableBase=Math.max(0,Math.round((afterReserve-x.losses)*100)/100);
 let grossRaw=0,rateLabel="";
 if(x.rateType==="general"){grossRaw=taxableBase*.25;rateLabel="Tipo general · 25 %";}
 else if(x.rateType==="micro"){if(x.turnover>=1000000)throw new Error("La INCN de referencia no cumple el umbral de microempresa inferior a 1.000.000 €. Revisa también las reglas de grupo y vinculación.");grossRaw=Math.min(taxableBase,50000)*.19+Math.max(0,taxableBase-50000)*.21;rateLabel="Microempresa · 19 % hasta 50.000 € y 21 % sobre el exceso";}
 else if(x.rateType==="small"){if(x.turnover>=10000000)throw new Error("La INCN de referencia supera el umbral general de entidad de reducida dimensión. Revisa las reglas de grupo y exclusiones.");grossRaw=taxableBase*.23;rateLabel="Entidad de reducida dimensión · 23 %";}
 else if(x.rateType==="new"){grossRaw=taxableBase*.15;rateLabel="Entidad de nueva creación · 15 % (requisitos legales pendientes de comprobación)";}
 else if(x.rateType==="manual"){const mr=x.manualRate??0;if(!Number.isFinite(mr)||mr<0||mr>35)throw new Error("Tipo manual no válido.");grossRaw=taxableBase*mr/100;rateLabel="Tipo manual introducido · "+mr.toLocaleString("es-ES")+" %";}
 else throw new Error("Tipo impositivo no válido.");
 const gross=Math.round(grossRaw*100)/100;const creditsApplied=Math.min(gross,x.credits);const liquid=Math.max(0,Math.round((gross-creditsApplied)*100)/100);const balance=Math.round((liquid-x.withheld-x.installments)*100)/100;
 return {preBase,binLimitPercent,binLimit,taxableBase,gross,creditsApplied,liquid,balance,rateLabel};
}
