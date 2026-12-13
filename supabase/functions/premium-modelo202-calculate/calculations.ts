export type Model202Input = { turnover:number; base:number; rate:number; credits:number; withheld:number; prior:number; accounting:number };
export function calculateModel202(x: Model202Input) {
  const highTurnover=x.turnover>=10000000;
  const ratePercent=highTurnover?Math.ceil(x.rate*19/20):Math.floor(x.rate*5/7);
  const gross=Math.round(x.base*ratePercent/100*100)/100;
  const afterBonifications=Math.max(0,Math.round((gross-x.credits-x.withheld)*100)/100);
  const percentagePayment=Math.max(0,Math.round((afterBonifications-x.prior)*100)/100);
  const minimumPayment=highTurnover?Math.max(0,Math.round((x.accounting*.23-x.prior)*100)/100):0;
  const due=Math.max(percentagePayment,minimumPayment);
  return {highTurnover,ratePercent,gross,afterBonifications,percentagePayment,minimumPayment,due};
}
