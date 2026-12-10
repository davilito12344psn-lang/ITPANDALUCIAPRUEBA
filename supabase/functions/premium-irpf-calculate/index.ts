import { createClient } from "npm:@supabase/supabase-js@2.120.0";
const SITE_ORIGIN="https://davilito12344psn-lang.github.io";
const URL=Deno.env.get("SUPABASE_URL")??"";
const KEY=Deno.env.get("SUPABASE_ANON_KEY")??Deno.env.get("SUPABASE_PUBLISHABLE_KEY")??"";
const MAX_BODY=4096;
function reply(body:unknown,status=200){return new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json; charset=utf-8","Access-Control-Allow-Origin":SITE_ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type","Access-Control-Max-Age":"600","Vary":"Origin","Cache-Control":"no-store, max-age=0","Pragma":"no-cache","X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'"}})}
async function readBody(req:Request){const reader=req.body?.getReader();if(!reader)throw new Error("Request body required");const chunks:Uint8Array[]=[];let total=0;while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX_BODY){await reader.cancel();throw new Error("Request too large");}chunks.push(value);}const bytes=new Uint8Array(total);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}const data=JSON.parse(new TextDecoder().decode(bytes));if(!data||typeof data!=="object"||Array.isArray(data))throw new Error("Invalid request");return data as Record<string,unknown>;}
function num(v:unknown,name:string,max=1000000000){if(typeof v!=="number"||!Number.isFinite(v)||v<0||v>max)throw new Error("Dato no válido: "+name);return v;}
const stateScale:[[number,number],...Array<[number,number]>]=[[12450,.095],[20200,.12],[35200,.15],[60000,.185],[300000,.225],[Infinity,.245]];
const regional:Record<string,[number,number][]>={
"Andalucía":[[13000,.095],[21100,.12],[35200,.15],[60000,.185],[Infinity,.225]],
"Aragón":[[13072.5,.095],[21210,.12],[36960,.15],[52500,.185],[60000,.205],[80000,.23],[90000,.24],[130000,.25],[Infinity,.255]],
"Asturias":[[12450,.09],[17707.2,.12],[33007.2,.14],[53407.2,.192],[70000,.215],[90000,.225],[175000,.25],[Infinity,.26]],
"Illes Balears":[[10000,.09],[18000,.1125],[30000,.1425],[48000,.175],[70000,.19],[90000,.2175],[120000,.2275],[175000,.2375],[Infinity,.2475]],
"Canarias":[[13748,.09],[19422,.115],[35924,.14],[57566,.185],[93268,.235],[123745,.25],[Infinity,.26]],
"Cantabria":[[13000,.085],[21000,.11],[35200,.145],[60000,.18],[90000,.225],[Infinity,.245]],
"Castilla-La Mancha":[[12450,.095],[20200,.12],[35200,.15],[60000,.185],[Infinity,.225]],
"Castilla y León":[[12450,.09],[20200,.12],[35200,.14],[53407.2,.185],[Infinity,.215]],
"Cataluña":[[12500,.095],[22000,.125],[33000,.16],[53000,.19],[90000,.215],[120000,.235],[175000,.245],[Infinity,.255]],
"Extremadura":[[12450,.08],[20200,.10],[24200,.16],[35200,.175],[60000,.21],[80200,.235],[99200,.24],[120200,.245],[Infinity,.25]],
"Galicia":[[12985.35,.09],[21068.6,.1165],[35200,.149],[60000,.184],[Infinity,.225]],
"Comunidad de Madrid":[[13362.22,.085],[19004.63,.107],[35425.68,.128],[57320.4,.174],[Infinity,.205]],
"Región de Murcia":[[12450,.095],[20200,.112],[34000,.133],[60000,.179],[Infinity,.225]],
"La Rioja":[[12450,.08],[20200,.106],[35200,.136],[40000,.178],[50000,.183],[60000,.19],[120000,.245],[Infinity,.27]],
"Comunitat Valenciana":[[12000,.09],[22000,.12],[32000,.15],[42000,.175],[52000,.20],[62000,.225],[72000,.25],[100000,.265],[150000,.275],[200000,.285],[Infinity,.295]],
"Ceuta":[[12450,.095],[20200,.12],[35200,.15],[60000,.185],[Infinity,.225]],
"Melilla":[[12450,.095],[20200,.12],[35200,.15],[60000,.185],[Infinity,.225]]
};
const regionalMinimum:Record<string,number>={"Andalucía":5790,"Aragón":5550,"Asturias":6105,"Illes Balears":5550,"Canarias":5606,"Cantabria":5550,"Castilla-La Mancha":5550,"Castilla y León":5550,"Cataluña":5550,"Extremadura":5550,"Galicia":5789,"Comunidad de Madrid":5956.65,"Región de Murcia":5550,"La Rioja":5550,"Comunitat Valenciana":6105,"Ceuta":5550,"Melilla":5550};
function round2(value:number){return Math.sign(value)*Math.round((Math.abs(value)+Number.EPSILON)*100)/100;}
function progressive(base:number,scale:[number,number][]){let total=0,lower=0;for(const [upper,rate] of scale){const slice=Math.max(0,Math.min(base,upper)-lower);total+=slice*rate;if(base<=upper)break;lower=upper;}return total;}
function workReduction(rnt:number){if(rnt<=14852)return 7302;if(rnt<=17673.52)return round2(7302-1.75*(rnt-14852));if(rnt<19747.5)return round2(2364.34-1.14*(rnt-17673.52));return 0;}
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("origin");if(origin&&origin!==SITE_ORIGIN)return reply({error:"Origin not allowed"},403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:{"Access-Control-Allow-Origin":SITE_ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type","Access-Control-Max-Age":"600","Vary":"Origin"}});
 if(req.method!=="POST")return reply({error:"Method not allowed"},405);
 if(!URL||!KEY)return reply({error:"Backend configuration unavailable"},503);
 if(Number(req.headers.get("content-length")??"0")>MAX_BODY)return reply({error:"Request too large"},413);
 const auth=req.headers.get("authorization")??"";if(!auth.startsWith("Bearer "))return reply({error:"Authentication required"},401);
 const supabase=createClient(URL,KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{headers:{Authorization:auth}}});
 const {data:userResult,error:authError}=await supabase.auth.getUser(auth.slice(7));if(authError||!userResult.user)return reply({error:"Invalid session"},401);
 const {data:profile,error:profileError}=await supabase.from("perfiles").select("nivel,es_admin").eq("id",userResult.user.id).maybeSingle();
 if(profileError||!profile)return reply({error:"Entitlement unavailable"},403);
 if(profile.es_admin===true){const {data:assurance,error}=await supabase.auth.mfa.getAuthenticatorAssuranceLevel(auth.slice(7));if(error||assurance?.currentLevel!=="aal2")return reply({error:"Administrator MFA required",mfa_required:true},403);}
 else if(profile.nivel!=="premium")return reply({error:"Premium subscription required"},403);
 let x:Record<string,unknown>;try{x=await readBody(req);}catch(e){const msg=e instanceof Error?e.message:"Invalid request";return reply({error:msg},msg==="Request too large"?413:400);}
 try{
  const year=String(x.year),community=String(x.community),filing=String(x.filing),disability=String(x.disability),disabilityAssistance=x.disabilityAssistance===true,andaluciaDisabledSpouse=x.andaluciaDisabledSpouse===true,incomeCeutaMelilla=x.incomeCeutaMelilla===true;
  const age=num(x.age,"edad",120),children=num(x.children??0,"descendientes",10),ascendants=num(x.ascendants??0,"ascendientes",100),childrenAges=Array.isArray(x.childrenAges)?x.childrenAges.map(v=>Number(v)):[],childrenEligible=x.childrenEligible===true;
  const salary=num(x.salary,"salario"),species=num(x.species,"retribuciones en especie"),ss=num(x.socialSecurity,"Seguridad Social"),withheld=num(x.withheld,"retenciones");
  const legalDefenseInvoiceTotal=num(x.legalDefenseInvoiceTotal??0,"factura de defensa jurídica"),stateLegalDefenseExpenseInput=num(x.stateLegalDefenseExpense??0,"gasto estatal de defensa jurídica"),andaluciaLegalDefenseDeductionInput=num(x.andaluciaLegalDefenseDeductionInput??0,"deducción andaluza por defensa jurídica"),andaluciaHousingAmounts=num(x.andaluciaHousingAmounts??0,"inversión en vivienda habitual"),andaluciaRentalAmounts=num(x.andaluciaRentalAmounts??0,"alquiler de vivienda habitual"),andaluciaEcologicalDonations=num(x.andaluciaEcologicalDonations??0,"donativos ecológicos"),andaluciaSportExpenses=num(x.andaluciaSportExpenses??0,"cuotas deportivas"),andaluciaVeterinaryExpenses=num(x.andaluciaVeterinaryExpenses??0,"gastos veterinarios"),andaluciaCeliacMembers=num(x.andaluciaCeliacMembers??0,"personas con celiaquía"),andaluciaSharesGeneralAmounts=num(x.andaluciaSharesGeneralAmounts??0,"inversión general en acciones"),andaluciaSharesUniversityAmounts=num(x.andaluciaSharesUniversityAmounts??0,"inversión universitaria en acciones");
  const legalDefenseEligible=x.legalDefenseEligible===true,andaluciaHousingHabitualEligible=x.andaluciaHousingHabitualEligible===true,andaluciaHousingProtected=x.andaluciaHousingProtected===true,andaluciaHousingHistoryAdjusted=x.andaluciaHousingHistoryAdjusted===true,andaluciaRentalHabitualEligible=x.andaluciaRentalHabitualEligible===true,andaluciaRentalContractHolder=x.andaluciaRentalContractHolder===true,andaluciaRentalLandlordNifAvailable=x.andaluciaRentalLandlordNifAvailable===true,andaluciaRentalVictimEligible=x.andaluciaRentalVictimEligible===true,andaluciaEcologicalDonationEligible=x.andaluciaEcologicalDonationEligible===true,andaluciaSportEligible=x.andaluciaSportEligible===true,andaluciaVeterinaryEligible=x.andaluciaVeterinaryEligible===true,andaluciaCeliacEligible=x.andaluciaCeliacEligible===true,andaluciaCeliacMedicalId=String(x.andaluciaCeliacMedicalId??"").trim(),andaluciaSharesGeneralEligible=x.andaluciaSharesGeneralEligible===true,andaluciaSharesUniversityEligible=x.andaluciaSharesUniversityEligible===true;
  const otherIds=["capital","rentals","business","gains","contributions","donations"];
  const other=otherIds.map(id=>num(x[id],id));
  let unsupported="";
  if(year!=="2025")unsupported="El ejercicio 2026 aún no dispone aquí de un módulo anual completo verificado por la AEAT. No se reutilizan automáticamente las reglas de 2025.";
  else if(!community||!regional[community])unsupported="Selecciona una comunidad autónoma válida.";
  else if(!Number.isInteger(age)||!Number.isInteger(children)||!Number.isInteger(ascendants)||children<0||children>10||!Number.isInteger(andaluciaCeliacMembers)||andaluciaCeliacMembers<0||andaluciaCeliacMembers>2||!["no","33-64","65+"].includes(disability))unsupported="La edad, los familiares y el número de personas con celiaquía deben ser números enteros dentro de los límites indicados.";
  else if(incomeCeutaMelilla&&community!=="Ceuta"&&community!=="Melilla")unsupported="La deducción por rentas de Ceuta/Melilla no se aplica a rendimientos del trabajo de contribuyentes no residentes en esas ciudades.";
  else if(!Object.prototype.hasOwnProperty.call(regionalMinimum,community))unsupported="Este módulo aún no tiene verificado el mínimo personal autonómico de esta comunidad. No se calcula un resultado parcial con el mínimo estatal como sustituto.";
  else if(age<18||age>=65)unsupported="Este módulo solo cubre contribuyentes de 18 a 64 años. Los mínimos por edad requieren un cálculo adicional.";
  else if(filing!=="individual")unsupported="Este módulo aún no calcula tributación conjunta.";
  else if(ascendants!==0)unsupported="Este módulo no aplica todavía mínimos por ascendientes. No muestra un resultado parcial como si fuera definitivo.";
  else if(children>0&&(community!=="Andalucía"||!childrenEligible||childrenAges.length!==children||childrenAges.some(a=>!Number.isInteger(a)||a<0||a>24)))unsupported="Para incluir descendientes, esta versión solo admite Andalucía 2025 y exige edades de todos los descendientes que generan mínimo (0 a 24 años, ordenados del mayor al menor), convivencia/dependencia, rentas dentro de límites, ausencia de discapacidad y derecho íntegro al mínimo sin prorrateo.";
  else if(children===0&&childrenAges.length>0)unsupported="Has introducido edades de descendientes, pero el número de descendientes es cero.";
  else if(disability!=="no"&&community!=="Andalucía")unsupported="El mínimo por discapacidad y la deducción autonómica de discapacidad solo están verificados en esta versión para Andalucía 2025.";
  else if(disability==="no"&&disabilityAssistance)unsupported="La ayuda de terceras personas o movilidad reducida solo se puede marcar si existe una discapacidad reconocida.";
  else if(andaluciaDisabledSpouse&&community!=="Andalucía")unsupported="La deducción por cónyuge o pareja con discapacidad solo está verificada para Andalucía 2025.";
  else if((andaluciaSharesGeneralAmounts>0||andaluciaSharesUniversityAmounts>0)&&community!=="Andalucía")unsupported="La deducción por inversión en acciones y participaciones solo está verificada para Andalucía 2025.";
  else if(andaluciaSharesGeneralAmounts>0&&!andaluciaSharesGeneralEligible)unsupported="Confirma todos los requisitos legales de la inversión general en acciones y participaciones andaluzas.";
  else if(andaluciaSharesUniversityAmounts>0&&(!andaluciaSharesGeneralEligible||!andaluciaSharesUniversityEligible))unsupported="La inversión universitaria exige también los requisitos generales y que la sociedad haya sido creada o participada por una universidad o centro de investigación.";
  else if(other.some(v=>v!==0))unsupported="Para calcular correctamente otras rentas, reducciones y deducciones hacen falta reglas de integración y compensación. Este módulo solo admite rendimientos del trabajo.";
  else if((andaluciaHousingAmounts+andaluciaRentalAmounts+andaluciaEcologicalDonations+andaluciaSportExpenses+andaluciaVeterinaryExpenses)>0 && community!=="Andalucía")unsupported="Las diez deducciones autonómicas capturadas en este formulario solo están verificadas para residentes en Andalucía en el ejercicio 2025.";
  else if(andaluciaHousingAmounts>0&&(!andaluciaHousingHabitualEligible||!andaluciaHousingHistoryAdjusted||(age>=35&&!andaluciaHousingProtected)))unsupported="Confirma vivienda habitual, ajuste de inversiones anteriores y, si tienes 35 años o más, calificación de vivienda protegida.";
  else if(andaluciaRentalAmounts>0&&(!andaluciaRentalHabitualEligible||!andaluciaRentalContractHolder||!andaluciaRentalLandlordNifAvailable||(age>=35&&!andaluciaRentalVictimEligible)))unsupported="Para la deducción por alquiler debes confirmar vivienda habitual, titularidad del contrato, NIF del arrendador y, si tienes 35 años o más, la condición legal de víctima que da derecho.";
  else if((stateLegalDefenseExpenseInput>0||andaluciaLegalDefenseDeductionInput>0)&&!legalDefenseEligible)unsupported="Confirma que los gastos de defensa jurídica son honorarios de profesionales del Derecho por litigios judiciales directamente relacionados con quien te paga los rendimientos del trabajo.";
  else if(stateLegalDefenseExpenseInput>300||andaluciaLegalDefenseDeductionInput>200)unsupported="El gasto estatal de defensa jurídica no puede superar 300 € y la deducción autonómica andaluza no puede superar 200 €.";
  else if(stateLegalDefenseExpenseInput+andaluciaLegalDefenseDeductionInput>legalDefenseInvoiceTotal)unsupported="La suma de los importes asignados a gasto estatal y deducción autonómica supera el total de la factura de defensa jurídica.";
  else if(andaluciaLegalDefenseDeductionInput>0&&community!=="Andalucía")unsupported="La deducción autonómica por defensa jurídica solo corresponde a residentes en Andalucía.";
  else if(andaluciaLegalDefenseDeductionInput>0&&x.andaluciaLegalDefenseTypeEligible!==true)unsupported="Confirma que el procedimiento judicial corresponde a despido, extinción del contrato o reclamación de cantidades.";
  else if(andaluciaEcologicalDonations>0&&!andaluciaEcologicalDonationEligible)unsupported="Confirma que los donativos se realizaron a entidades que cumplen los requisitos de la deducción ecológica andaluza.";
  else if(andaluciaSportExpenses>0&&!andaluciaSportEligible)unsupported="Confirma que las cuotas deportivas y el pago cumplen los requisitos de la deducción andaluza.";
  else if(andaluciaVeterinaryExpenses>0&&!andaluciaVeterinaryEligible)unsupported="Confirma que los gastos veterinarios, animal, plazo, pago y factura cumplen los requisitos de la deducción andaluza.";
  else if(andaluciaCeliacMembers>0&&(community!=="Andalucía"||!andaluciaCeliacEligible||!andaluciaCeliacMedicalId||andaluciaCeliacMedicalId.length>30||!/^[A-Za-z0-9./-]+$/.test(andaluciaCeliacMedicalId)))unsupported="Para la deducción por celiaquía indica un diagnóstico definitivo acreditado y el CNP/número de colegiado del profesional. En esta versión solo se incluyen el contribuyente y su cónyuge/pareja inscrita.";
  else if(species!==0)unsupported="Las retribuciones en especie requieren valoración fiscal e ingreso a cuenta. Este módulo admite de momento solo retribución dineraria.";
  else if(ss>salary)unsupported="Las cotizaciones a la Seguridad Social no pueden superar las retribuciones íntegras introducidas.";
  else if(salary===0)unsupported="Introduce rendimientos dinerarios del trabajo para calcular."
  if(unsupported)return reply({status:"unsupported",message:unsupported});
  const stateLegalDefenseExpense=round2(stateLegalDefenseExpenseInput);
  const rnt=round2(Math.max(0,salary-ss-stateLegalDefenseExpense));
  const otherExpenses=round2(Math.min(2000,rnt));
  const net=round2(Math.max(0,rnt-otherExpenses));
  const reduction=workReduction(rnt);
  const taxable=round2(Math.max(0,net-reduction));
  if(community==="Andalucía"&&(andaluciaHousingAmounts>0||andaluciaRentalAmounts>0)&&taxable>25000)return reply({status:"unsupported",message:"La suma de bases imponibles general y del ahorro supera el límite de 25.000 € para las deducciones andaluzas de vivienda/alquiler en tributación individual."});
  if(community==="Andalucía"&&andaluciaVeterinaryExpenses>0&&taxable>80000)return reply({status:"unsupported",message:"La suma de bases imponibles general y del ahorro supera el límite de 80.000 € para la deducción veterinaria andaluza en tributación individual."});
  if(community==="Andalucía"&&andaluciaDisabledSpouse&&taxable>25000)return reply({status:"unsupported",message:"La suma de bases imponibles general y del ahorro supera el límite de 25.000 € para la deducción por cónyuge o pareja con discapacidad en tributación individual."});
  const stateDisabilityMinimum=disability==="33-64"?3000:disability==="65+"?9000:0;
  const stateDisabilityAssistance=disability!=="no"&&(disability==="65+"||disabilityAssistance)?3000:0;
  const regionalDisabilityMinimum=community==="Andalucía"?(disability==="33-64"?3130:disability==="65+"?9390:0):0;
  const regionalDisabilityAssistance=disability!=="no"&&(disability==="65+"||disabilityAssistance)&&community==="Andalucía"?3130:0;
  const stateDescendantMinimum=childrenAges.reduce((sum,a,i)=>sum+[2400,2700,4000,4500][Math.min(i,3)]+(a<3?2800:0),0);
  const regionalDescendantMinimum=community==="Andalucía"?childrenAges.reduce((sum,a,i)=>sum+[2510,2820,4170,4700][Math.min(i,3)]+(a<3?2920:0),0):0;
  const stateMinimum=Math.min(5550+stateDisabilityMinimum+stateDisabilityAssistance+stateDescendantMinimum,taxable);
  const regionMinimum=Math.min(regionalMinimum[community]+regionalDisabilityMinimum+regionalDisabilityAssistance+regionalDescendantMinimum,taxable);
  const stateQuota=round2(Math.max(0,progressive(taxable,stateScale)-progressive(stateMinimum,stateScale)));
  const regionalQuota=round2(Math.max(0,progressive(taxable,regional[community])-progressive(regionMinimum,regional[community])));
  const grossQuota=round2(stateQuota+regionalQuota);
  const andaluciaHousingDeduction=community==="Andalucía"&&taxable<=25000&&andaluciaHousingHabitualEligible&&andaluciaHousingHistoryAdjusted&&(age<35||andaluciaHousingProtected)?round2(Math.min(andaluciaHousingAmounts,9040)*.06):0;
  const andaluciaRentalDeduction=community==="Andalucía"&&taxable<=25000&&andaluciaRentalHabitualEligible&&andaluciaRentalContractHolder&&andaluciaRentalLandlordNifAvailable&&(age<35||andaluciaRentalVictimEligible)?round2(Math.min(andaluciaRentalAmounts*.15,1200)):0;
  const andaluciaLegalDefenseDeduction=community==="Andalucía"?round2(andaluciaLegalDefenseDeductionInput):0;
  const andaluciaEcologicalDonationDeduction=community==="Andalucía"&&andaluciaEcologicalDonationEligible?round2(Math.min(andaluciaEcologicalDonations*.10,150)):0;
  const andaluciaSportDeduction=community==="Andalucía"&&andaluciaSportEligible?round2(Math.min(andaluciaSportExpenses*.15,100)):0;
  const andaluciaVeterinaryDeduction=community==="Andalucía"&&andaluciaVeterinaryEligible&&taxable<=80000?round2(Math.min(andaluciaVeterinaryExpenses*.30,100)):0;
  const andaluciaCeliacDeduction=community==="Andalucía"?round2(andaluciaCeliacMembers*100):0;
  const andaluciaDisabilityDeduction=community==="Andalucía"&&disability!=="no"&&taxable<=25000?150:0;
  const andaluciaDisabledSpouseDeduction=community==="Andalucía"&&andaluciaDisabledSpouse&&taxable<=25000?100:0;
  const andaluciaSharesDeduction=community==="Andalucía"?round2(Math.min(andaluciaSharesGeneralAmounts*.20,4000)+Math.min(andaluciaSharesUniversityAmounts*.50,12000)):0;
  const andaluciaDeductionsRequested=round2(andaluciaHousingDeduction+andaluciaRentalDeduction+andaluciaLegalDefenseDeduction+andaluciaEcologicalDonationDeduction+andaluciaSportDeduction+andaluciaVeterinaryDeduction+andaluciaCeliacDeduction+andaluciaDisabilityDeduction+andaluciaDisabledSpouseDeduction+andaluciaSharesDeduction);
  if(community==="Andalucía"&&andaluciaDeductionsRequested>regionalQuota)return reply({status:"unsupported",message:"El total de las deducciones andaluzas introducidas supera la cuota íntegra autonómica disponible. No se asigna un orden de prioridad ni se inventa un reparto parcial."});
  const andaluciaDeductionsApplied=community==="Andalucía"?andaluciaDeductionsRequested:0;
  const ceutaMelillaDeduction=incomeCeutaMelilla?round2(grossQuota*.60):0;
  const quotaAfterDeductions=round2(grossQuota-andaluciaDeductionsApplied);
  const quotaBeforeWorkIncomeDeduction=round2(Math.max(0,quotaAfterDeductions-ceutaMelillaDeduction));
  const workIncomeDeductionRaw=salary<=16576?340:salary<18276?round2(340-.2*(salary-16576)):0;
  const workIncomeDeduction=round2(Math.min(workIncomeDeductionRaw,quotaBeforeWorkIncomeDeduction));
  const balance=round2(quotaBeforeWorkIncomeDeduction-workIncomeDeduction-withheld);
  const modelo100Boxes:Record<string,number>={};
  if(community==="Andalucía"){modelo100Boxes["0856"]=andaluciaDisabilityDeduction;modelo100Boxes["0864"]=andaluciaDisabledSpouseDeduction;modelo100Boxes["0854"]=andaluciaSharesDeduction;modelo100Boxes["0852"]=andaluciaHousingDeduction;modelo100Boxes["0853"]=andaluciaRentalDeduction;modelo100Boxes["0863"]=andaluciaLegalDefenseDeduction;modelo100Boxes["0851"]=andaluciaEcologicalDonationDeduction;modelo100Boxes["0921"]=andaluciaSportDeduction;modelo100Boxes["0995"]=andaluciaVeterinaryDeduction;modelo100Boxes["1476"]=andaluciaCeliacDeduction;}
  if(ceutaMelillaDeduction>0)modelo100Boxes["0727"]=ceutaMelillaDeduction;
  modelo100Boxes["0414"]=workIncomeDeduction;
  const modelo100AdditionalData:Record<string,string>={};if(andaluciaCeliacMedicalId)modelo100AdditionalData["2244"]=andaluciaCeliacMedicalId;if(andaluciaSharesDeduction>0)modelo100AdditionalData["1136"]=String(andaluciaSharesDeduction);
  return reply({status:"calculated",year,community,salary,socialSecurity:ss,legalDefenseInvoiceTotal,stateLegalDefenseExpense,otherExpenses,rnt,net,reduction,taxable,stateQuota,regionalQuota,grossQuota,stateMinimum,regionMinimum,andaluciaHousingDeduction,andaluciaRentalDeduction,andaluciaLegalDefenseDeduction,andaluciaEcologicalDonationDeduction,andaluciaSportDeduction,andaluciaVeterinaryDeduction,andaluciaCeliacDeduction,andaluciaDisabilityDeduction,andaluciaDisabledSpouseDeduction,andaluciaSharesDeduction,andaluciaDeductionsApplied,quotaAfterDeductions,ceutaMelillaDeduction,workIncomeDeduction,modelo100Boxes,modelo100AdditionalData,withheld,balance,
   message:"Cálculo limitado de cuota íntegra general para contribuyente individual de 18 a 64 años, sin ascendientes, con salario dinerario como única renta; admite descendientes que generen mínimo solo en Andalucía 2025 bajo condiciones estrictas, y discapacidad propia reconocida y cónyuge/pareja inscrita no declarante con discapacidad únicamente para Andalucía 2025; calcula los mínimos estatal y autonómico correspondientes. En Andalucía 2025 se calculan diez deducciones bajo confirmación de requisitos, con límites legales y referencias a casillas individuales del Modelo 100 (0852, 0853, 0854, 0856, 0864, 0863, 0851, 0921, 0995 y 1476); no se genera la casilla total 0564 porque la fórmula impresa agrupa solo parte de las líneas y aún debe verificarse cómo Renta WEB integra las demás mediante 0865 u otro mecanismo. Los gastos de defensa jurídica se distribuyen expresamente entre el gasto estatal (máximo 300 euros) y la deducción autonómica (máximo 200 euros), sin superar la factura. La nueva deducción estatal por obtención de rendimientos del trabajo de la DA 61 LIRPF se calcula para salarios inferiores a 18.276 euros cuando no existen otras rentas no exentas superiores a 6.500 euros; al tratarse de una nómina como única renta, se aplica el límite proporcional de cuota correspondiente. La casilla de Modelo 100 es 0414. La escala especial de Ceuta/Melilla se aplica solo a residentes habituales en esas ciudades. La deducción del 60% por rendimientos del trabajo obtenidos allí solo se calcula para residentes en Ceuta o Melilla y si todos los trabajos se han realizado efectivamente allí; los no residentes no pueden aplicarla a sus rendimientos del trabajo. No se calcula el prorrateo de rentas mixtas ni las demás deducciones; no es un Modelo 100 completo."});
 }catch(e){return reply({error:e instanceof Error?e.message:"Invalid calculation input"},400);}
});
