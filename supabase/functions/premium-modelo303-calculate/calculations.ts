export function calculateModel303Totals(x:{output:number[];input:number[];territoryPercent:number;carry:number;importPending:number;art80Adjustment:number;annualAdjustment:number}) {
 const round2=(value:number)=>Math.sign(value)*Math.round((Math.abs(value)+Number.EPSILON)*100)/100;
 const outputTotal=round2(x.output.reduce((sum,value)=>sum+value,0));
 const inputTotal=round2(x.input.reduce((sum,value)=>sum+value,0));
 const generalResult=round2(outputTotal-inputTotal);
 const total64=round2(generalResult+x.art80Adjustment);
 const attributedResult=round2(total64*x.territoryPercent/100);
 const carryApplied=round2(Math.min(x.carry,Math.max(0,attributedResult+x.importPending)));
 const carryRemaining=round2(Math.max(0,x.carry-carryApplied));
 const result69=round2(attributedResult+x.importPending-carryApplied+x.annualAdjustment);
 return {outputTotal,inputTotal,generalResult,total64,attributedResult,carryApplied,carryRemaining,result69,result:result69};
}
