const engine = await Deno.readTextFile(new URL("../index.ts", import.meta.url));
const root = new URL("../../../../", import.meta.url);
const html = await Deno.readTextFile(new URL("calculadora-itp-viviendas.html", root));

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

Deno.test("Baleares: la bonificación del 100 % exige primera vivienda y plena propiedad", () => {
  assert(engine.includes("firstHome&&fullOwnership&&balearicOwnership>=50"),
    "El 100 % requiere primera vivienda y al menos el 50 % en plena propiedad.");
  assert(html.includes("adquirir al menos el 50 % en plena propiedad"),
    "La interfaz debe distinguir plena propiedad de usufructo o derecho de uso.");
});

Deno.test("Baleares: una adquisición parcial exige el valor total del inmueble", () => {
  assert(engine.includes("fullOwnership&&(balearicOwnership===0||balearicOwnership>=99.99)?base:0"),
    "No debe confundirse la base de la participación adquirida con el valor total.");
  assert(html.includes("cuando adquieras una participación"),
    "La interfaz debe advertir que el valor total es obligatorio para compras parciales.");
});

Deno.test("Baleares: la bonificación agraria del 99 % no se acumula automáticamente con otros regímenes especiales", () => {
  assert(engine.includes("balearicAgriculturalRural&&(balearicParcbit||balearicNoVatWaiver||balearicVpl)"),
    "La bonificación agraria debe quedar separada de ParcBit, no renuncia a IVA y VPL.");
  assert(engine.includes("los supuestos especiales seleccionados no se combinan automáticamente"),
    "El servidor debe advertir de incompatibilidad y pedir simulaciones independientes.");
});

Deno.test("Baleares: la simulación personal se realiza por sujeto pasivo", () => {
  assert(html.includes("simulación independiente por cada adquirente"),
    "La interfaz debe indicar una simulación independiente por adquirente.");
  assert(html.includes("autoliquidaciones individuales"),
    "La interfaz debe informar de la individualización de autoliquidaciones.");
  assert(engine.includes("balearicAllBuyers"),
    "El servidor debe comprobar la confirmación de cálculo individual.");
});
Deno.test("Baleares: VPL y VPO se distinguen y no se presume una exención TPO", () => {
  assert(html.includes("VPL no es lo mismo que VPO"), "La interfaz debe distinguir vivienda de precio limitado y vivienda de protección oficial.");
  assert(html.includes("no acredita por sí solo una exención de TPO en una reventa"), "La interfaz no debe aplicar una exención automática de VPO a una reventa.");
});
Deno.test("Baleares: la categoría especial se aplica solo a familias monoparentales", () => {
  assert(html.includes("familia monoparental de categoría especial"), "La casilla debe identificar únicamente la categoría monoparental especial.");
  assert(html.includes("Las familias numerosas utilizan el límite específico del concepto TP7"), "La interfaz debe distinguir TP7 de TP8.");
});
Deno.test("Baleares: la superficie de la vivienda agraria accesoria se limita en la interfaz", () => {
  assert(html.includes('id="house-premium-balearic-agricultural-home-area" type="number" min="0" max="130"'), "La interfaz debe limitar la vivienda accesoria a 130 m², además de validarlo en el servidor.");
});
