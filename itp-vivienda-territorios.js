/* ITPRF Andalucía · motor territorial ITP vivienda usada · ejercicio 2026
   Tipos generales contrastados con Tributación Autonómica 2026 y textos oficiales enlazados.
   Los beneficios especiales solo se aplican cuando el motor dispone de requisitos suficientes.
*/
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const regions = [
    ["andalucia","Andalucía"],["aragon","Aragón"],["asturias","Principado de Asturias"],
    ["baleares","Illes Balears"],["canarias","Canarias"],["cantabria","Cantabria"],
    ["castilla-la-mancha","Castilla-La Mancha"],["castilla-leon","Castilla y León"],
    ["cataluna","Cataluña"],["extremadura","Extremadura"],["galicia","Galicia"],
    ["madrid","Comunidad de Madrid"],["murcia","Región de Murcia"],["rioja","La Rioja"],
    ["valencia","Comunitat Valenciana"],["navarra","Comunidad Foral de Navarra"],
    ["pais-vasco","País Vasco"],["ceuta","Ceuta"],["melilla","Melilla"]
  ];
  const provinces = [["alava","Álava"],["bizkaia","Bizkaia"],["gipuzkoa","Gipuzkoa"]];
  const sourceUrls = {
    andalucia:"https://www.juntadeandalucia.es/organismos/economiahaciendayfondoseuropeos/areas/tributos-juego/tributos/paginas/impuestos-cedidos-transmisiones.html",
    aragon:"https://www.boe.es/buscar/act.php?id=BOA-d-2005-90006",
    asturias:"https://www.boe.es/buscar/act.php?id=BOE-A-2015-945&p=20251202&tn=1",
    baleares:"https://sede.atib.es/cva/tributos/contenido/ITPAJD_Info_Norma",
    canarias:"https://www.boe.es/buscar/act.php?id=BOC-j-2009-90008",
    cantabria:"https://www.boe.es/buscar/act.php?id=BOCT-c-2008-90028",
    "castilla-la-mancha":"https://www.boe.es/buscar/act.php?id=BOE-A-2014-1368",
    "castilla-leon":"https://www.boe.es/buscar/act.php?id=BOCL-h-2013-90254",
    cataluna:"https://www.boe.es/buscar/act.php?id=BOE-A-2024-6951",
    extremadura:"https://www.boe.es/buscar/act.php?id=BOE-A-2018-8159",
    galicia:"https://www.boe.es/buscar/act.php?id=BOE-A-2011-18161",
    madrid:"https://www.boe.es/buscar/act.php?id=BOCM-m-2010-90068",
    murcia:"https://www.boe.es/buscar/act.php?id=BOE-A-2011-10542",
    rioja:"https://www.boe.es/buscar/act.php?id=BOE-A-2017-13750",
    valencia:"https://www.boe.es/buscar/act.php?id=BOE-A-1998-8202",
    navarra:"https://www.boe.es/buscar/act.php?id=BON-n-1999-90001",
    ceuta:"https://www.boe.es/buscar/act.php?id=BOE-A-1993-25359",
    melilla:"https://www.boe.es/buscar/act.php?id=BOE-A-1993-25359"
  };
  function normalizeMunicipality(value){let s=String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();for(const article of ["el","la","los","las"]){const suffix=" "+article;if(s.endsWith(suffix))s=article+" "+s.slice(0,-suffix.length).trim();}return s;}
  const ANDALUSIA_RURAL_2026=new Set(["Abla","Abrucena","Albanchez","Alboloduy","Alcolea","Alcóntar","Alcudia de Monteagud","Alhabia","Alicún","Almócita","Alsodux","Armuña de Almanzora","Bacares","Bayárcal","Bayarque","Bédar","Beires","Benitagla","Benizalón","Bentarique","Canjáyar","Castro de Filabres","Chercos","Chirivel","Cóbdar","Enix","Felix","Fines","Fiñana","Fondón","Gérgal","Huécija","Íllar","Instinción","Laroya","Láujar de Andarax","Líjar","Lubrín","Lucainena de las Torres","Lúcar","María","Nacimiento","Ohanes","Olula de Castro","Oria","Padules","Partaloa","Paterna del Río","Purchena","Rágol","Rioja","Santa Cruz de Marchena","Santa Fe de Mondújar","Senés","Serón","Sierro","Somontín","Sorbas","Suflí","Taberno","Tahal","Terque","Tres Villas, Las","Turrillas","Uleila del Campo","Urrácal","Velefique","Vélez-Blanco","Algar","Benaocaz","Bosque, El","Castellar de la Frontera","Gastor, El","Grazalema","San Martín del Tesorillo","Setenil de las Bodegas","Torre Alháquime","Villaluenga del Rosario","Zahara de la Sierra","Alcaracejos","Almedinilla","Añora","Belmez","Blázquez, Los","Cañete de las Torres","Carcabuey","Cardeña","Conquista","Dos Torres","Encinas Reales","Espiel","Fuente Carreteros","Fuente la Lancha","Fuente-Tójar","Granjuela, La","Guadalcázar","Guijarrosa, La","Guijo, El","Luque","Monturque","Obejo","Palenciana","Pedro Abad","Pedroche","San Sebastián de los Ballesteros","Santa Eufemia","Torrecampo","Valenzuela","Valsequillo","Victoria, La","Villaharta","Villanueva del Duque","Villanueva del Rey","Villaralto","Viso, El","Zuheros","Agrón","Alamedilla","Albondón","Albuñán","Albuñuelas","Aldeire","Algarinejo","Alicún de Ortega","Almegíjar","Alpujarra de la Sierra","Alquife","Arenas del Rey","Beas de Granada","Beas de Guadix","Benalúa de las Villas","Benamaurel","Bérchules","Bubión","Busquístar","Cacín","Cádiar","Calahorra, La","Calicasas","Campotéjar","Cáñar","Capileira","Carataunas","Cástaras","Castilléjar","Castril","Chimeneas","Cogollos de Guadix","Cogollos de la Vega","Colomera","Cortes de Baza","Cortes y Graena","Cuevas del Campo","Darro","Dehesas de Guadix","Dehesas Viejas","Deifontes","Diezma","Dílar","Dólar","Domingo Pérez de Granada","Dúdar","Escúzar","Ferreira","Fonelas","Fornes","Freila","Galera","Gobernador","Gor","Gorafe","Guadahortuna","Guájares, Los","Güéjar Sierra","Güevéjar","Huélago","Huéneja","Huétor de Santillán","Ítrabo","Játar","Jayena","Jérez del Marquesado","Jete","Juviles","Lanteira","Lecrín","Lentegí","Lobras","Lugros","Lújar","Malahá, La","Marchal","Molvízar","Montejícar","Montillana","Morelábor","Murtas","Nevada","Nigüelas","Nívar","Orce","Otívar","Pampaneira","Pedro Martínez","Peza, La","Pinar, El","Pinos Genil","Píñar","Polícar","Polopos","Pórtugos","Puebla de Don Fadrique","Purullena","Quéntar","Rubite","Salar","Santa Cruz del Comercio","Soportújar","Sorvilán","Taha, La","Torre-Cardela","Torvizcón","Trevélez","Turón","Ugíjar","Valderrubio","Valle del Zalabí","Valle, El","Válor","Ventas de Huelma","Villamena","Villanueva de las Torres","Villanueva Mesía","Víznar","Zafarraya","Zagra","Zújar","Alájar","Almendro, El","Almonaster la Real","Aroche","Arroyomolinos de León","Berrocal","Cabezas Rubias","Cala","Calañas","Campillo, El","Campofrío","Cañaveral de León","Castaño del Robledo","Cerro de Andévalo, El","Chucena","Corteconcepción","Cortelazor","Cumbres de Enmedio","Cumbres de San Bartolomé","Cumbres Mayores","Encinasola","Escacena del Campo","Fuenteheridos","Galaroza","Granada de Río-Tinto, La","Granado, El","Higuera de la Sierra","Hinojales","Jabugo","Linares de la Sierra","Manzanilla","Marines, Los","Nava, La","Paymogo","Puerto Moral","Rosal de la Frontera","San Silvestre de Guzmán","Sanlúcar de Guadiana","Santa Ana la Real","Santa Bárbara de Casa","Santa Olalla del Cala","Valdelarco","Villablanca","Villanueva de las Cruces","Villanueva de los Castillejos","Villarrasa","Zalamea la Real","Zarza-Perrunal, La","Zufre","Albanchez de Mágina","Aldeaquemada","Arquillos","Arroyo del Ojanco","Baños de la Encina","Bedmar y Garcíez","Begíjar","Bélmez de la Moraleda","Benatae","Cabra del Santo Cristo","Cambil","Campillo de Arenas","Canena","Carboneros","Cárcheles","Cazalilla","Chiclana de Segura","Chilluévar","Escañuela","Espeluy","Frailes","Fuerte del Rey","Génave","Guarromán","Higuera de Calatrava","Hinojares","Hornos","Huesa","Ibros","Iruela, La","Iznatoraf","Jabalquinto","Jimena","Lahiguera","Larva","Lupión","Montizón","Noalejo","Orcera","Pegalajar","Puente de Génave","Puerta de Segura, La","Santa Elena","Santiago de Calatrava","Santiago-Pontones","Santo Tomé","Segura de la Sierra","Siles","Sorihuela del Guadalimar","Torreblascopedro","Torres","Torres de Albánchez","Villanueva de la Reina","Villardompardo","Villarrodrigo","Alcaucín","Alfarnate","Alfarnatejo","Algatocín","Almáchar","Almargen","Alozaina","Alpandeire","Árchez","Ardales","Arenas","Atajate","Benadalid","Benalauría","Benamargosa","Benaoján","Benarrabá","Borge, El","Burgo, El","Canillas de Aceituno","Canillas de Albaida","Cañete la Real","Carratraca","Cartajima","Casarabonela","Comares","Cuevas Bajas","Cuevas del Becerro","Cútar","Faraján","Gaucín","Genalguacil","Guaro","Igualeja","Istán","Iznate","Jimera de Líbar","Jubrique","Júzcar","Macharaviaya","Moclinejo","Monda","Montecorto","Montejaque","Parauta","Pujerra","Riogordo","Salares","Sayalonga","Sedella","Serrato","Tolox","Totalán","Valle de Abdalajís","Villanueva de Tapia","Viñuela","Yunquera","Aguadulce","Alanís","Algámitas","Almadén de la Plata","Carrión de los Céspedes","Castilleja de Guzmán","Castilleja del Campo","Castillo de las Guardas, El","Coripe","Garrobo, El","Guadalcanal","Lora de Estepa","Madroño, El","Marinaleda","Martín de la Jara","Navas de la Concepción, Las","Palmar de Troya, El","Pedroso, El","Pruna","Puebla de los Infantes, La","Real de la Jara, El","Ronquillo, El","San Nicolás del Puerto","Villanueva de San Juan"].map(normalizeMunicipality));
  const parseEuro = value => { const raw=String(value??"").trim().replace(/[€\s]/g,""); if(!raw)return 0; let normalized=raw; if(raw.includes(",")){normalized=raw.replace(/\./g,"").replace(",",".");} else if(/^\d{1,3}(?:\.\d{3})+$/.test(raw)){normalized=raw.replace(/\./g,"");} const n=Number(normalized); return Number.isFinite(n)?n:NaN; };
  const money = n => new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR"}).format(n);
  const progressive = (base, brackets) => {
    let previous=0,tax=0;
    for (const [limit,rate] of brackets) {
      const part=Math.max(0,Math.min(base,limit)-previous);
      tax+=part*rate;
      if(base<=limit) return tax;
      previous=limit;
    }
    const last=brackets[brackets.length-1];
    return tax+Math.max(0,base-previous)*last[1];
  };
  const effective = (tax,base) => tax/base;
  const balearicMeanRate = (totalTax,totalValue) => { const pct=totalTax/totalValue*100; const hundredths=Math.floor(pct*100+1e-8); const third=Math.floor(pct*1000+1e-7)%10; return (hundredths+(third>5?1:0))/10000; };
  function standard(region,base,devengo,province,propertyValue=base) {
    switch(region) {
      case "andalucia": return {tax:base*.07,rate:.07,label:"Tipo general andaluz del 7 %",source:"Ley 5/2021, arts. 41 y 43"};
      case "aragon": {const total=propertyValue>0?propertyValue:base;const totalTax=progressive(total,[[400000,.08],[450000,.085],[500000,.09],[750000,.095],[Infinity,.10]]);const average=totalTax/total;const t=base*average;return {tax:t,rate:effective(t,base),label:"Escala general aragonesa determinada por el valor íntegro del inmueble y aplicada proporcionalmente a la base del adquirente",source:"D. Legislativo 1/2005, art. 121-1"};}
      case "asturias": {const r=base<=300000?.08:base<=500000?.09:.10;return {tax:base*r,rate:r,label:"Tipo según valor íntegro del inmueble",source:"D. Legislativo 2/2014, art. 26"};}
      case "baleares": {const total=propertyValue>0?propertyValue:base;const totalTax=progressive(total,[[400000,.08],[600000,.09],[1000000,.10],[2000000,.12],[Infinity,.13]]);const mean=balearicMeanRate(totalTax,total);const t=base*mean;return {tax:t,rate:mean,label:"Tipo medio balear calculado sobre el valor total del inmueble y aplicado a la base imponible del adquirente",source:"D. Legislativo 1/2014, art. 10.a), texto vigente 2026"};}
      case "canarias": return {tax:base*.065,rate:.065,label:"Tipo general canario del 6,5 %",source:"D. Legislativo 1/2009, art. 31, redacción Ley 9/2025"};
      case "cantabria": return {tax:base*.09,rate:.09,label:"Tipo general cántabro del 9 %",source:"D. Legislativo 62/2008, art. 9"};
      case "castilla-la-mancha": return {tax:base*.09,rate:.09,label:"Tipo general del 9 %",source:"Ley 8/2013, art. 19"};
      case "castilla-leon": {const t=Math.min(base,250000)*.08+Math.max(0,base-250000)*.10;return {tax:t,rate:effective(t,base),label:"8 % hasta 250.000 € y 10 % sobre el exceso",source:"D. Legislativo 1/2013, art. 25"};}
      case "cataluna": {const t=progressive(base,[[600000,.10],[900000,.11],[1500000,.12],[Infinity,.13]]);return {tax:t,rate:effective(t,base),label:"Tarifa general progresiva: 10 % hasta 600.000 €, 11 % entre 600.000 y 900.000 €, 12 % entre 900.000 y 1.500.000 € y 13 % sobre el exceso",source:"D. Legislativo 1/2024, art. 641-1.1, redacción del Decreto-ley 5/2025"};}
      case "extremadura": {const t=progressive(base,[[360000,.08],[600000,.10],[Infinity,.11]]);return {tax:t,rate:effective(t,base),label:"Escala general extremeña por tramos",source:"D. Legislativo 1/2018, art. 36"};}
      case "galicia": return {tax:base*.08,rate:.08,label:"Tipo general gallego del 8 %; posible 7 % para vivienda habitual con límites de precio y patrimonio",source:"D. Legislativo 1/2011, art. 14, redacción 27-3-2026"};
      case "madrid": return {tax:base*.06,rate:.06,label:"Tipo general madrileño del 6 %",source:"D. Legislativo 1/2010, art. 28"};
      case "murcia": return {tax:base*.08,rate:.08,label:"Tipo general murciano del 8 %; existen tipos reducidos del 3 % para jóvenes hasta 40 años, personas con discapacidad ≥65 % y familias numerosas, sujetos a requisitos",source:"D. Legislativo 1/2010, art. 6, texto vigente 2026"};
      case "rioja": return {tax:base*.07,rate:.07,label:"Tipo general riojano del 7 %; tipos reducidos del 3 %, 4 % y 5 % en supuestos tasados",source:"Ley 10/2017, arts. 44 y 45"};
      case "valencia": {const r=devengo>="2026-06-01"?(base>1000000?.11:.09):.10;return {tax:base*r,rate:r,label:devengo>="2026-06-01"?(r===.11?"Tipo del 11 % por valor superior a 1.000.000 €":"Tipo general del 9 % desde 1-6-2026"):"Tipo general anterior al 1-6-2026: 10 %",source:"Ley 13/1997, art. 13.Uno"};}
      case "navarra": return {tax:base*.06,rate:.06,label:"Tipo general navarro del 6 % (sin beneficio especial acreditado)",source:"DFL 129/1999, art. 8"};
      case "pais-vasco": {
        if(!province) throw new Error("Selecciona el territorio histórico del País Vasco.");
        const ordinary=base*.04;
        return {tax:ordinary,rate:.04,label:"Tipo general para transmisión de vivienda en el territorio histórico seleccionado: 4 %",source:province==="bizkaia"?"Norma Foral 1/2011, art. 13":province==="alava"?"Norma Foral 11/2003, art. 43":"Norma Foral 18/1987, art. 11",note:"El 4 % exige declaración responsable y no superar el límite de cinco viviendas en más del 50 %. Sin acreditación se aplicará el 6 %; el 2,5 % tiene requisitos propios y se analiza por separado."};
      }
      case "ceuta": case "melilla": return {tax:base*.06*.5,rate:.03,label:"Tipo estatal del 6 % con bonificación del 50 % en TPO para inmuebles situados en la ciudad",source:"RDL 1/1993, art. 57 bis.3.a"};
      default: throw new Error("Territorio no reconocido.");
    }
  }
  function calculate() {
    const selectedRegion=$("house-region")?.value||"andalucia";
    if($("house-free-full-ownership")?.checked!==true) throw new Error("La calculadora gratuita está pensada para la compra del 100 % de una vivienda. Para calcular una participación, varios compradores con situaciones distintas u otra operación especial, utiliza el simulador Premium.");
    if(["navarra","pais-vasco"].includes(selectedRegion)) throw new Error("Navarra y País Vasco tienen reglas forales específicas. Para evitar una estimación incompleta, estos casos deben revisarse en el simulador avanzado.");

    const region=$("house-region")?.value||"andalucia";
    const baseInput=$("house-base");
    let base=parseEuro(baseInput?.value);
    if(region!=="navarra"&&region!=="pais-vasco") {
      const declared=parseEuro($("house-declared-value")?.value);
      const price=parseEuro($("m600-price")?.value);
      const reference=parseEuro($("m600-reference")?.value);
      const market=parseEuro($("house-market-value")?.value);
      for(const [name,value] of [["valor declarado",declared],["precio",price],["valor de referencia",reference],["valor de mercado",market]]) {
        if(!Number.isFinite(value)||value<0) throw new Error("Revisa el "+name+": no puede ser negativo.");
      }
      const candidates=reference>0?[reference,declared,price]:[declared,price,market];
      base=Math.max(...candidates);
      if(base<=0) throw new Error(reference>0?"Introduce el valor de referencia o el valor/precio declarado.":"Sin valor de referencia, introduce el valor declarado, el precio o el valor de mercado para determinar la base.");
      if(baseInput)baseInput.value=base.toFixed(2);
    } else {
      if(!Number.isFinite(base)||base<=0) throw new Error("En Navarra y País Vasco introduce la base imponible determinada conforme a la normativa foral.");
    }
    const province=$("house-province")?.value||"";
    if(region==="andalucia"&&$("house-andalucia-storm-replacement-free")?.checked===true)throw new Error("Andalucía: has indicado una adquisición de sustitución por daños de las borrascas de 2026. No mostramos una cuota ordinaria porque puede corresponder un tipo extraordinario del 0 % o del 3,5 % sujeto a requisitos territoriales y documentales. Revisa la norma y solicita una comprobación documental antes de liquidar.");
    const declaredPropertyValue=parseEuro($("house-property-value")?.value);
    if(!Number.isFinite(declaredPropertyValue)||declaredPropertyValue<0)throw new Error("El valor total del inmueble no puede ser negativo.");
    if(region==="andalucia"&&declaredPropertyValue<=0&&$("house-free-full-ownership")?.checked!==true)throw new Error("Para esta operación necesitamos revisar el valor total del inmueble en el simulador avanzado.");
    if(region==="canarias"&&$("house-free-full-ownership")?.checked!==true)throw new Error("Canarias: la calculadora gratuita no puede prorratear el límite de 200.000 € ni los requisitos individuales en una compra de participación. Utiliza el simulador avanzado para calcular cada adquirente por separado.");
    const propertyValue=declaredPropertyValue>0?declaredPropertyValue:base;
    if(propertyValue+0.01<base)throw new Error("El valor total del inmueble no puede ser inferior a la base imponible de tu participación.");
    const use=$("house-use")?.value||"other";
    const profile=$("house-profile")?.value||"none";
    const date=$("m600-date")?.value||"";
    if(!date)throw new Error("Indica la fecha real de devengo de la compraventa.");
    if(!/^2026-\d{2}-\d{2}$/.test(date)||new Date(date+"T00:00:00Z").toISOString().slice(0,10)!==date)throw new Error("La fecha de devengo no es válida.");
    if(!date.startsWith("2026-")) throw new Error("Esta versión de tarifas está contrastada para devengos de 2026. Para otra fecha no se activará una tarifa no verificada.");
    if(region==="canarias"&&date>"2026-12-10")throw new Error("Canarias: esta versión está verificada para devengos hasta el 10/12/2026. Para fechas posteriores debe revisarse la normativa antes de calcular.");
    let result=standard(region,base,date,province,propertyValue);
    if(region==="asturias" && use==="habitual") {
      const age=parseEuro($("house-asturias-free-age")?.value);
      const eligible=(profile==="under36"&&age>0&&age<=35)||(profile==="family"&&$("house-asturias-free-family-title")?.checked===true)||(profile==="singleParent"&&$("house-asturias-free-single-parent")?.checked===true)||(profile==="violence"&&$("house-asturias-free-vawg")?.checked===true)||(profile==="rural"&&$("house-asturias-free-rural")?.checked===true);
      if(eligible&&$("house-asturias-free-occupation")?.checked===true&&$("house-asturias-free-all-buyers")?.checked===true) {
        const rate=base<=150000?.04:.06;
        result={tax:base*rate,rate,label:"Tipo reducido asturiano del "+(rate*100)+" % para vivienda habitual: colectivo o concejo elegible y compromiso de ocupación en seis meses y permanencia de tres años",source:"D. Legislativo 2/2014, art. 32 bis",note:"El tipo se aplica también, dentro de los límites legales, a un trastero y hasta dos plazas de garaje adquiridos conjuntamente. Verifica los datos del concejo y la acreditación del colectivo."};
      } else {
        result.note="Asturias contempla el 4 % hasta 150.000 € y el 6 % por encima para vivienda habitual de jóvenes hasta 35 años, familias numerosas, familias monoparentales, mujeres víctimas de violencia de género y viviendas situadas en concejos oficialmente clasificados en riesgo de despoblamiento o en crisis demográfica. La clasificación debe comprobarse en la zonificación oficial vigente en la fecha del devengo; no deben utilizarse los antiguos umbrales de población y pérdida demográfica. También deben acreditarse los requisitos y el compromiso de ocupación.";
      }
    }
    const canariasFreeAllBuyersPropertyRule=$("house-canarias-free-all-buyers-property-rule")?.checked===true;
    const canariasFreeResidenceCommitment=$("house-canarias-free-residence-commitment")?.checked===true;
    if(region==="canarias"&&$("house-canarias-free-tpo-confirmed")?.checked!==true)throw new Error("Canarias: confirma que se trata de una compraventa ordinaria de segunda o ulterior entrega de vivienda usada sujeta a TPO, no de una opción, permuta, dación, aportación societaria, extinción de condominio ni otro negocio especial. Si tributa por IGIC/IVA o AJD, esta calculadora no es aplicable.");
    if(region==="canarias"&&$("house-canarias-free-not-la-palma-affected")?.checked!==true)throw new Error("Canarias: confirma que no concurre el tipo cero especial de La Palma para personas titulares de vivienda destruida por la lava; si puede aplicarse, utiliza Premium y revisa el art. 6.1.b del Decreto-ley 12/2021.");
    if(region==="canarias"&&$("house-canarias-free-not-auction")?.checked!==true)throw new Error("Canarias: la calculadora gratuita no cubre adquisiciones en subasta, cuyo tipo general puede ser del 7 %. Confirma que no es una subasta o utiliza el simulador Premium.");
    if(region==="canarias"&&$("house-canarias-free-property-scope-confirmed")?.checked!==true)throw new Error("Canarias: confirma que la participación adquirida es de pleno dominio de una vivienda usada y que los anejos incluidos se transmiten conjuntamente en el mismo edificio. Usufructo, nuda propiedad y anejos situados en otro edificio o transmitidos por separado requieren cálculo separado.");
    if(region==="canarias" && use==="habitual" && $("house-canarias-free-all-buyers")?.checked===true && canariasFreeResidenceCommitment && canariasFreeAllBuyersPropertyRule && base<=200000) {
      result={tax:base*.05,rate:.05,label:"Tipo canario del 5 % para vivienda habitual con base imponible total ≤200.000 € y requisitos de todos los adquirentes y titularidad previa",source:"D. Legislativo 1/2009, art. 31.1.a, redacción Ley 9/2025",note:"Todos los adquirentes deben ser personas físicas y destinarla a vivienda habitual. Si algún adquirente es titular de otras viviendas o derechos incompatibles, debe transmitirlos todos en escritura pública dentro de dos años. Incluye garajes y anexos transmitidos conjuntamente en el límite."};
    }
    if(region==="canarias" && use==="habitual" && !canariasFreeResidenceCommitment) result.note=[result.note,"No se aplica el tipo reducido del 5 % porque no se ha confirmado el compromiso de ocupación efectiva en 12 meses y mantenimiento de la vivienda habitual durante al menos 3 años; se conserva el tipo general del 6,5 %."].filter(Boolean).join(" ");
    if(region==="cantabria") { const source="D. Legislativo 62/2008, art. 9, apartados 2 a 7"; let tax=base*.09,label="Tipo general cántabro del 9 %"; if(use==="habitual"){tax=Math.min(base,300000)*.07+Math.max(0,base-300000)*.09;label="Vivienda habitual: 7 % hasta 300.000 € y 9 % sobre el exceso";} result={tax,rate:effective(tax,base),label,source,note:profile!=="none"?"La calculadora gratuita no aplica tipos especiales cántabros: requieren verificar edad, acreditaciones, límites y participación de cada adquirente en el simulador avanzado.":""}; }
    if(region==="andalucia" && use==="habitual" && $("house-andalucia-free-residence")?.checked===true) {
      const declaredPrice=parseEuro($("m600-price")?.value);
      const cadastralReference=parseEuro($("m600-reference")?.value);
      const propertyValue=declaredPropertyValue>0?declaredPropertyValue:Math.max(base,Number.isFinite(declaredPrice)?declaredPrice:0,Number.isFinite(cadastralReference)?cadastralReference:0);
      const municipality=$("m600-municipality")?.value||"";
      const shareRaw=Number($("house-andalucia-eligible-share-free")?.value??100);
      if(!Number.isFinite(shareRaw)||shareRaw<0||shareRaw>100)throw new Error("Andalucía: la participación de adquirentes que cumplen los requisitos debe estar entre 0 y 100 %.");
      const married=$("house-andalucia-married-free")?.checked===true;
      if(married&&shareRaw<=0)throw new Error("Andalucía: la regla especial de matrimonio o pareja inscrita exige que al menos uno de los adquirentes cumpla realmente el requisito del tipo reducido.");
      let reducedRate=0,reducedLabel="",reducedSource="Ley 5/2021, art. 43";
      const andaluciaAge=parseEuro($("house-andalucia-free-age")?.value);
      if(profile==="under35"&&andaluciaAge>0&&andaluciaAge<35&&propertyValue<=150000){reducedRate=.035;reducedLabel="Tipo reducido andaluz del 3,5 % por adquirente menor de 35 años y vivienda habitual de valor ≤150.000 €.";}
      else if(profile==="violence"&&propertyValue<=150000){reducedRate=.035;reducedLabel="Tipo reducido andaluz del 3,5 % por víctima de violencia doméstica o terrorismo y vivienda habitual de valor ≤150.000 €.";}
      else if(profile==="rural"&&propertyValue<=150000&&/^2026-/.test(date)&&ANDALUSIA_RURAL_2026.has(normalizeMunicipality(municipality))){reducedRate=.035;reducedLabel="Tipo reducido andaluz del 3,5 % por vivienda habitual en municipio incluido en el anexo oficial de despoblación 2026 y valor ≤150.000 €.";reducedSource="Ley 5/2021, art. 43.g; Resolución BOJA de 15-12-2025";}
      else if((["disability33to65","disability65"].includes(profile)||$("house-andalucia-family-disability")?.checked===true)&&propertyValue<=250000){reducedRate=.035;reducedLabel="Tipo reducido andaluz del 3,5 % por discapacidad igual o superior al 33 % del adquirente o integrante del núcleo familiar, y valor ≤250.000 €.";reducedSource="Ley 5/2021, art. 43.c, redacción Ley 8/2025";}
      else if(profile==="family"&&$("house-andalucia-family-title-free")?.checked===true&&propertyValue<=250000){reducedRate=.035;reducedLabel="Tipo reducido andaluz del 3,5 % para miembro de familia numerosa y vivienda habitual de valor ≤250.000 €.";}
      else if(propertyValue<=150000){reducedRate=.06;reducedLabel="Tipo reducido andaluz del 6 % para vivienda habitual de valor ≤150.000 €.";}
      if(reducedRate>0){
        const eligibleShare=married?1:shareRaw/100;
        const tax=base*reducedRate*eligibleShare+base*.07*(1-eligibleShare);
        result={tax,rate:tax/base,label:reducedLabel+" Participación con derecho al tipo reducido: "+(eligibleShare*100).toLocaleString("es-ES")+" %.",source:reducedSource,note:"El límite se comprueba sobre el valor del 100 % del inmueble y, en su caso, anejos adquiridos conjuntamente. Si hay varios compradores, indica el porcentaje de quienes cumplen los requisitos. La regla especial de matrimonio o pareja inscrita solo debe marcarse cuando la adquisición conjunta se realiza como tal y al menos uno cumple el requisito legal."};
      } else if(profile==="rural"){
        result.note="No se ha aplicado el 3,5 % rural: el municipio debe figurar en el anexo oficial de 2026 y el valor total del inmueble no puede superar 150.000 €. Comprueba la denominación oficial y la fecha de devengo.";
      } else if(profile==="under35"&&!(andaluciaAge>0&&andaluciaAge<35)){result.note="No se aplica el tipo andaluz del 3,5 % por edad: indica una edad inferior a 35 años y acredita el requisito. Si el valor total del inmueble no supera 150.000 €, puede corresponder el tipo habitual general del 6 %.";} else if(profile==="disability"){
        result.note="No se aplica el 3,5 % por discapacidad sin acreditar un grado legal igual o superior al 33 %. Selecciona el tramo correcto o comprueba el supuesto con el simulador Premium.";
      }
      if(profile==="family"&&$("house-andalucia-family-title-free")?.checked!==true)result.note="No se aplica el 3,5 % por familia numerosa sin título oficial vigente. Si la vivienda cumple los requisitos generales y su valor total no supera 150.000 €, puede corresponder el 6 %.";
    }
    if(region==="andalucia" && use==="habitual" && $("house-andalucia-free-residence")?.checked!==true){result.note="No se ha aplicado el tipo reducido andaluz para vivienda habitual porque no has confirmado el compromiso legal de ocupación efectiva en un máximo de 12 meses y permanencia mínima de tres años. Se muestra el tipo general del 7 %; si cumples el compromiso, marca la casilla y vuelve a calcular.";} 
    if(region==="pais-vasco" && province) {
      const homesRaw=$("house-homes-count")?.value ?? "";
      const homes=Number(homesRaw);
      if(homesRaw.trim()===""||!Number.isInteger(homes)||homes<0) throw new Error("Indica cuántas viviendas tienes en propiedad en más del 50 % para comprobar el límite foral de cinco.");
      const generalDeclaration=$("house-foral-general-declaration")?.checked===true;
      if(homes>5||!generalDeclaration) { result.tax=base*.06;result.rate=.06;result.label=homes>5?"Tipo del 6 % por superar el límite de titularidad de cinco viviendas":"Tipo del 6 %: falta la declaración responsable necesaria para aplicar el 4 %"; } else { result.tax=base*.04;result.rate=.04;result.label="Tipo general del 4 % con declaración responsable y límite de cinco viviendas acreditados"; }
      const areaValue=Number($("house-area")?.value);
      const houseType=$("house-type")?.value||"";
      const plot=Number($("house-plot")?.value||0);
      const eligibleSurface=areaValue>0&&areaValue<=120&&houseType!==""&&(houseType!=="unifamiliar"||(plot>0&&plot<=300));
      const eligibleFamily=profile==="family";
      const otherOk=$("house-no-other-home")?.checked===true;
      const deedOk=$("house-deed-declaration")?.checked===true;
      if(use==="habitual" && (eligibleSurface||eligibleFamily) && otherOk && deedOk) {
        result.tax=base*.025;result.rate=.025;result.label="Tipo reducido foral del 2,5 % por superficie/familia numerosa con requisitos declarados";
        result.note="La aplicación exige además vivienda habitual, no titularidad superior al 25 % de otra vivienda en el municipio y declaración expresa en escritura.";
      } else if(use==="habitual" && (eligibleSurface||eligibleFamily)) {
        result.note="No se ha aplicado el 2,5 %: confirma los requisitos adicionales de titularidad y declaración en escritura.";
      }
    }
    if(["aragon","baleares","extremadura","galicia","murcia","rioja","valencia"].includes(region)) result.note="No se ha aplicado un tipo reducido: los beneficios de este territorio requieren comprobar requisitos adicionales de renta, patrimonio, valor, titularidad, familia, VPO o municipio que aún no se han validado para esta operación.";
    if(region==="cantabria"&&profile!=="none") result.note="La versión gratuita no aplica los tipos reducidos especiales de Cantabria. Entre otros, existen supuestos para menores de 40 años, familias numerosas o monoparentales, discapacidad del 33 % al 64 %, viviendas protegidas y municipios incluidos en la delimitación oficial de riesgo de despoblamiento. El simulador avanzado debe comprobar los requisitos, límites y, cuando proceda, la participación individual de cada adquirente.";
    if(region==="canarias"&&use==="habitual"&&!( $("house-canarias-free-all-buyers")?.checked===true && canariasFreeAllBuyersPropertyRule && base<=200000)) result.note="Canarias aplica el 5 % a vivienda habitual de base total ≤200.000 € si todos los adquirentes son personas físicas y la destinan a vivienda habitual, y todos los adquirentes cumplen individualmente el requisito de no tener otra vivienda o de transmitir en escritura pública todas las viviendas o derechos incompatibles dentro de dos años. No se aplica sin acreditar esos requisitos.";
    if(region==="navarra"&&use==="habitual") result.note="Navarra contempla tipos especiales (entre otros, familia con dos o más hijos y municipios en riesgo de despoblación). No se han aplicado sin validar los requisitos y el municipio.";
    if(region==="canarias")result.note=(result.note?result.note+" ":"")+"Esta estimación gratuita solo calcula el tipo general del 6,5 % y, si procede, el 5 % del artículo 31. No calcula los tipos personales del 1 % (familia numerosa, discapacidad igual o superior al 65 % y familia monoparental), el 0 % de vivienda protegida ni la bonificación del 20 % del artículo 35; comprueba esos beneficios en el simulador Premium.";
    if(region==="andalucia")result.note=(result.note?result.note+" ":"")+"Medida temporal por borrascas (Decreto-ley 1/2026; devengos del 23-01-2026 al 31-12-2026): el 0 % TPO para vivienda habitual de sustitución exige que la vivienda dañada esté en el ámbito territorial oficial, sea irreparable por derrumbe total o parcial, ruina o necesidad de demolición, se identifique en la escritura, no se haya usado ya para sustituirla en otra adquisición y que en el documento público conste que el adquirente ha solicitado al órgano municipal competente la declaración de ruina, demolición o determinación expresa de inviabilidad técnica de reparación; este beneficio del 0 % se aplica provisionalmente y queda condicionado a que el órgano municipal competente dicte resolución favorable declarando la ruina, acordando la demolición o determinando expresamente la inviabilidad técnica de reparación; si el procedimiento termina de otro modo, habrá que regularizar. El valor del 100 % del pleno dominio, incluidos los anejos adquiridos conjuntamente, no puede superar 250.000 €. Para inmuebles de sustitución que NO sean vivienda habitual, el tipo es 3,5 % TPO hasta 150.000 €: también debe identificarse el inmueble dañado y constar la solicitud municipal en el documento público; este beneficio es provisional hasta resolución administrativa favorable y, si no se obtiene, hay que regularizar. El AJD tiene tipos propios (0 % vivienda habitual y 0,3 % otros usos) y no se calcula aquí. Comprueba el municipio en el listado oficial. Existe además un tipo del 2 % para profesionales inmobiliarios: la actividad principal debe ser construcción, promoción o compraventa/arrendamiento por cuenta propia; la escritura debe declarar que la vivienda se incorpora al activo circulante para venderla; el valor no puede superar 500.000 € y debe revenderse en escritura pública, con entrega de posesión, dentro de dos años y con TPO sujeto y no exento. Esta calculadora no aplica ese régimen profesional: si compras como profesional para reventa, no utilices la cuota ordinaria como resultado definitivo.";
    return {...result,base,tax:Math.round(result.tax*100)/100,region,province,date,sourceUrl:region==="pais-vasco"?(province==="alava"?"https://www.araba.eus/BOTHA/Boletines/2025/044/2025_044_01182_C.pdf":province==="bizkaia"?"https://www.bizkaia.eus/documents/880307/15187815/ca_1_2011.pdf":"https://www.gipuzkoa.eus/documents/2456431/2854433/NF%2B18-1987%2B%282025%29.pdf/fd85880e-c8c0-641d-eead-3869889f88ad"):sourceUrls[region]};
  }
  document.addEventListener("DOMContentLoaded",()=>{
    const region=$("house-region"),province=$("house-province"),area=$("house-area"),profile=$("house-profile");
    const accrualDate=$("m600-date");
    if(accrualDate&&!accrualDate.value){const now=new Date();accrualDate.value=[now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");}
    const provinceWrap=$("house-province-wrap"),areaWrap=$("house-area-wrap"),profileWrap=profile?.closest(".house-field");
    if(!region)return;
    let wasCanarias=region.value==="canarias";
    const sync=()=>{
      const isCanarias=region.value==="canarias";
      if(wasCanarias&&!isCanarias){for(const id of ["house-canarias-free-tpo-confirmed","house-canarias-free-not-la-palma-affected","house-canarias-free-not-auction","house-canarias-free-all-buyers","house-canarias-free-residence-commitment","house-canarias-free-all-buyers-property-rule","house-canarias-free-property-scope-confirmed"]){const field=$(id);if(field)field.checked=false;}}
      wasCanarias=isCanarias;
      const isBasque=region.value==="pais-vasco";
      const isForal=isBasque||region.value==="navarra";
      const baseInput=$("house-base"),baseHelp=$("house-base-help");
      if(baseInput)baseInput.readOnly=!isForal;
      if(baseHelp)baseHelp.textContent=isForal?"Territorio foral: introduce la base determinada conforme a la normativa de Navarra o del territorio histórico correspondiente.":"La base se calcula automáticamente: valor de referencia, salvo que el valor declarado o el precio sean superiores; si no existe referencia, se toma el mayor entre valor declarado, precio y valor de mercado.";
      const refreshBase=()=>{
        if(isForal)return;
        const declared=parseEuro($("house-declared-value")?.value),price=parseEuro($("m600-price")?.value),reference=parseEuro($("m600-reference")?.value),market=parseEuro($("house-market-value")?.value);
        const vals=reference>0?[reference,declared,price]:[declared,price,market];
        const max=Math.max(...vals);
        if(baseInput)baseInput.value=max>0?max.toFixed(2):"";
      };
      for(const id of ["house-declared-value","house-market-value","m600-price","m600-reference"])if($(id))$(id).oninput=refreshBase;
      refreshBase();
      const astFields=$("house-asturias-free-fields"),canaryFields=$("house-canarias-free-fields"),andaluciaFields=$("house-andalucia-free-fields");const andaluciaFamilyTitleField=$("house-andalucia-family-title-free-wrap");if(andaluciaFamilyTitleField)andaluciaFamilyTitleField.hidden=!(region.value==="andalucia"&&profile.value==="family");
      if(astFields)astFields.hidden=region.value!=="asturias";
      if(canaryFields)canaryFields.hidden=region.value!=="canarias";
      if(andaluciaFields)andaluciaFields.hidden=region.value!=="andalucia";
      if(provinceWrap)provinceWrap.hidden=!isBasque;
      if(areaWrap)areaWrap.hidden=!isBasque;
      const homesWrap=$("house-homes-wrap"),generalDeclarationWrap=$("house-foral-general-declaration-wrap"),checks=$("house-foral-checks"),typeWrap=$("house-type-wrap"),plotWrap=$("house-plot-wrap"),foralNote=$("house-foral-note");
      if(typeWrap)typeWrap.hidden=!isBasque;
      if(plotWrap)plotWrap.hidden=!(isBasque&&$("house-type")?.value==="unifamiliar");
      if(foralNote)foralNote.hidden=!["pais-vasco","navarra"].includes(region.value);
      if(homesWrap)homesWrap.hidden=!isBasque;
      if(generalDeclarationWrap)generalDeclarationWrap.hidden=!isBasque;
      if(checks)checks.hidden=!isBasque;
      if(profileWrap)profileWrap.hidden=!(region.value==="andalucia" || region.value==="pais-vasco" || region.value==="cantabria" || region.value==="asturias");
      if(province)province.required=isBasque;
      if($("house-type"))$("house-type").required=isBasque;
      const andalusiaAgeField=$("house-andalucia-age-field");if(andalusiaAgeField)andalusiaAgeField.hidden=!(region.value==="andalucia"&&profile.value==="under35");
      const andaluciaResidence=$("house-andalucia-free-residence-wrap");if(andaluciaResidence)andaluciaResidence.hidden=!(region.value==="andalucia"&&$("house-use")?.value==="habitual");
      const label=$("house-scope-label");if(label)label.textContent=(regions.find(x=>x[0]===region.value)?.[1]||"Territorio")+" · tarifas generales 2026";
      const result=$("house-free-result");if(result)result.hidden=true;
    };
    region.addEventListener("change",sync);profile.addEventListener("change",sync);province?.addEventListener("change",sync);$("house-type")?.addEventListener("change",sync);$("house-use")?.addEventListener("change",sync);
    for(const id of ["m600-price","m600-reference","house-use","house-free-full-ownership","house-andalucia-free-residence","house-canarias-free-tpo-confirmed","house-canarias-free-not-la-palma-affected","house-canarias-free-not-auction","house-canarias-free-all-buyers","house-canarias-free-residence-commitment","house-canarias-free-all-buyers-property-rule","house-canarias-free-property-scope-confirmed"]) {
      const field=$(id); field?.addEventListener("input",()=>{const result=$("house-free-result");if(result)result.hidden=true;}); field?.addEventListener("change",()=>{const result=$("house-free-result");if(result)result.hidden=true;});
    }
    sync();
    const button=$("house-free-calc");
    button?.addEventListener("click",e=>{
      e.preventDefault();e.stopImmediatePropagation();
      try{
        const r=calculate();
        $("house-free-total").textContent=money(r.tax);
        $("house-free-detail").textContent="Base estimada: "+money(r.base)+" · Tipo aplicado: "+(r.rate*100).toLocaleString("es-ES",{maximumFractionDigits:4})+" % · "+r.label+".";
        const note=$("house-free-note");
        if(note)note.textContent=r.region==="baleares"?"Estimación básica para una compra del 100 % de la vivienda. No aplica automáticamente beneficios personales ni especiales. En Illes Balears, el Modelo 600 debe presentarse, con carácter general, en el plazo de un mes desde el devengo. Consulta ATIB y el simulador Premium para comprobar requisitos y beneficios. Fecha de devengo: "+r.date+".":"Estimación básica para una compra del 100 % de la vivienda. No comprueba automáticamente beneficios personales, familiares, rurales ni supuestos especiales. La fecha usada es "+r.date+". Consulta la norma oficial y revisa el simulador avanzado si crees que puedes tener derecho a una reducción.";
        const source=$("house-free-source");if(source)source.href=r.sourceUrl;
        $("house-free-result").hidden=false;
      }catch(err){$("house-free-result").hidden=false;$("house-free-total").textContent="No calculado";$("house-free-detail").textContent=err.message;const note=$("house-free-note");if(note)note.textContent="";}
    },true);
    $("house-clear")?.addEventListener("click",()=>{if(region)region.value="andalucia";if(province)province.value="";if($("house-free-full-ownership"))$("house-free-full-ownership").checked=true;if($("m600-price"))$("m600-price").value="";if($("m600-reference"))$("m600-reference").value="";if($("house-use"))$("house-use").value="habitual";if($("house-andalucia-free-residence"))$("house-andalucia-free-residence").checked=false;if($("house-base"))$("house-base").value="";if(area)area.value="";if($("house-type"))$("house-type").value="";if($("house-plot"))$("house-plot").value="";if($("house-homes-count"))$("house-homes-count").value="";if($("house-foral-general-declaration"))$("house-foral-general-declaration").checked=false;if($("house-asturias-free-age"))$("house-asturias-free-age").value="";if($("house-andalucia-free-age"))$("house-andalucia-free-age").value="";if($("house-andalucia-eligible-share-free"))$("house-andalucia-eligible-share-free").value="100";for(const id of ["house-andalucia-family-disability","house-andalucia-family-title-free","house-andalucia-married-free","house-andalucia-storm-replacement-free","house-asturias-free-occupation","house-asturias-free-all-buyers","house-asturias-free-family-title","house-asturias-free-single-parent","house-asturias-free-vawg","house-asturias-free-rural","house-canarias-free-all-buyers","house-canarias-free-all-buyers-property-rule","house-canarias-free-residence-commitment","house-canarias-free-property-scope-confirmed","house-canarias-free-tpo-confirmed","house-canarias-free-not-auction"])if($(id))$(id).checked=false;if($("house-no-other-home"))$("house-no-other-home").checked=false;if($("house-deed-declaration"))$("house-deed-declaration").checked=false;sync();});
    window.ITPRFHouseTerritory={calculate,regions};
  });
})();