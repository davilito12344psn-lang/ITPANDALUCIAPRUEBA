export function calculateSimplifiedVat(input:{period:number;annual:number;percent:number;deductible:number;paid:number;minimum:number;adjust:number}) {
 const {period,annual,percent,deductible,paid,minimum,adjust}=input;
 const result=period<4?annual*percent/100-deductible+adjust:Math.max(annual-deductible,minimum)-paid+adjust;
 return Math.round(result*100)/100;
}
export function calculateModuleAnnual(input:{year:number;activity:"general"|"agri"|"forest";prior:number;amortization:number;index:number;diesel:number;fertilizer:number}) {
 const {year,activity,prior,amortization,index,diesel,fertilizer}=input;
 const amort=activity==="forest"?0:amortization;
 const eligibleAgri=year===2026&&activity==="agri";
 const dieselDeduction=eligibleAgri?diesel*.35:0;
 const fertilizerDeduction=eligibleAgri?fertilizer*.15:0;
 const beforeIndex=Math.max(0,prior-dieselDeduction-fertilizerDeduction-amort);
 const moduleNet=beforeIndex*index;
 const reduction=year===2026?0.10:0.05;
 const result=moduleNet*(1-reduction);
 return {amort,diesel:Math.round(dieselDeduction*100)/100,fertilizer:Math.round(fertilizerDeduction*100)/100,moduleNet:Math.round(moduleNet*100)/100,reduction,result:Math.round(result*100)/100,amortIgnored:activity==="forest"&&amortization>0,agriInputsIgnored:!eligibleAgri&&(diesel>0||fertilizer>0)};
}
