export type Model130CoreInput = {
 year:number; quarter:number; activity:"direct"|"agri"; method:"simplified"|"normal";
 income:number; expenses:number; extra:number; agriIncome:number; agriWithheld:number; withheldInput:number;
 paid:number; previous:number; prevNet:number; prevNetProvided:boolean; retentionRate:number; turnoverForThreshold:number;
 home:number; ceuta:boolean; palma:boolean;
};
export function calculateModel130Core(x:Model130CoreInput) {
 let gross=0,net=0,difficult=0,rate=0,installment=0,withheld=x.withheldInput;
 if(x.activity==="agri") { gross=x.agriIncome; net=gross*.02; withheld+=x.agriWithheld; rate=2; installment=net; }
 else {
  gross=x.income;
  const preNet=Math.max(0,gross-x.expenses-x.extra);
  if(x.method==="simplified") { const enhanced=x.year===2026&&x.quarter===4; const percentage=enhanced?.10:.05; const cap=enhanced?3000:2000; difficult=Math.min(preNet*percentage,cap); }
  net=Math.max(0,preNet-difficult); rate=x.year>=2027?(x.turnoverForThreshold===0||x.turnoverForThreshold<250000?19:20):20; installment=net*rate/100;
 }
 const palmaEligible=x.year===2026&&x.quarter>=3&&x.palma;
 if(x.ceuta||palmaEligible) installment*=.4;
 const lowIncomeReduction=x.prevNetProvided?(x.prevNet<=9000?100:x.prevNet<=10000?75:x.prevNet<=11000?50:x.prevNet<=12000?25:0):0;
 const beforeHome=installment-withheld-lowIncomeReduction;
 const homeApplied=Math.min(Math.max(0,beforeHome),x.home);
 const amount=beforeHome-homeApplied-x.paid-x.previous;
 return {gross,net:Math.round(net*100)/100,difficult:Math.round(difficult*100)/100,rate,installment:Math.round(installment*100)/100,withheld,lowIncomeReduction,homeApplied,amount:Math.round(amount*100)/100};
}
