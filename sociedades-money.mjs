// Shared exact decimal arithmetic for Impuesto sobre Sociedades calculators.
// Monetary inputs are rounded to the nearest cent, ties away from zero.
// Percentage products are rounded half-up to the nearest cent using integer arithmetic.
function decimalParts(value){
 if(typeof value!=="number"||!Number.isFinite(value))throw new TypeError("Importe no finito.");
 const source=String(value);
 const match=source.match(/^([+-]?)(\\d+)(?:\\.(\\d*))?(?:e([+-]?\\d+))?$/i);
 if(!match)throw new TypeError("Formato decimal no válido.");
 const sign=match[1]==="-"?-1n:1n;
 const fraction=match[3]??"";
 let coefficient=BigInt((match[2]+fraction).replace(/^0+(?=\\d)/,""))*sign;
 let scale=fraction.length-Number(match[4]??0);
 if(scale<0){coefficient*=10n**BigInt(-scale);scale=0;}
 return {coefficient,scale};
}
function divideHalfUp(numerator,denominator){
 if(denominator<=0n)throw new RangeError("Denominador no válido.");
 const negative=numerator<0n;
 const absolute=negative?-numerator:numerator;
 let quotient=absolute/denominator;
 const remainder=absolute%denominator;
 if(remainder*2n>=denominator)quotient+=1n;
 return negative?-quotient:quotient;
}
export function moneyToCents(value){
 const {coefficient,scale}=decimalParts(value);
 const cents=scale<=2?coefficient*10n**BigInt(2-scale):divideHalfUp(coefficient,10n**BigInt(scale-2));
 const result=Number(cents);
 if(!Number.isSafeInteger(result))throw new RangeError("Importe fuera del rango seguro.");
 return result;
}
export function centsToMoney(cents){
 if(!Number.isSafeInteger(cents))throw new RangeError("Importe fuera del rango seguro.");
 return cents/100;
}
export function roundMoney(value){return centsToMoney(moneyToCents(value));}
export function percentOfCents(baseCents,percent){
 if(!Number.isSafeInteger(baseCents))throw new RangeError("Base monetaria no válida.");
 const {coefficient,scale}=decimalParts(percent);
 const numerator=BigInt(baseCents)*coefficient;
 const denominator=100n*10n**BigInt(scale);
 const result=Number(divideHalfUp(numerator,denominator));
 if(!Number.isSafeInteger(result))throw new RangeError("Cuota fuera del rango seguro.");
 return result;
}
export function ratioOfCents(valueCents,numerator,denominator){
 if(!Number.isSafeInteger(valueCents)||!Number.isInteger(numerator)||!Number.isInteger(denominator)||denominator<=0)throw new RangeError("Proporción no válida.");
 return Number(divideHalfUp(BigInt(valueCents)*BigInt(numerator),BigInt(denominator)));
}
export function microCompanyQuotaCents(baseCents,periodDays){
 if(!Number.isSafeInteger(baseCents)||baseCents<0||!Number.isInteger(periodDays)||periodDays<1||periodDays>366)throw new RangeError("Base o duración no válida.");
 const fullBase=BigInt(baseCents)*365n;
 const threshold=fullBase<5000000n*BigInt(periodDays)?fullBase:5000000n*BigInt(periodDays);
 const numerator=threshold*19n+(fullBase-threshold)*21n;
 return Number(divideHalfUp(numerator,36500n));
}
export function addCents(...values){
 const total=values.reduce((sum,value)=>sum+BigInt(value),0n);
 const result=Number(total);
 if(!Number.isSafeInteger(result))throw new RangeError("Importe fuera del rango seguro.");
 return result;
}
globalThis.SociedadesMoney=Object.freeze({moneyToCents,centsToMoney,roundMoney,percentOfCents,ratioOfCents,microCompanyQuotaCents,addCents});
