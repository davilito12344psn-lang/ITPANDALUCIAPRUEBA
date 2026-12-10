# Protocolo técnico y matriz normativa — ITP vivienda Canarias

**Proyecto:** ITPRF Andalucía  
**Ámbito:** transmisiones patrimoniales onerosas de inmuebles usados situados en Canarias  
**Versión:** 1.35 — auditoría normativa y funcional de la rama; no integrada ni desplegada
**Fecha de revisión:** 10-12-2026  


> **Nota de lectura del historial:** las entradas posteriores a este encabezado forman un registro cronológico. Los estados de pruebas, commits, divergencia y tareas pendientes que aparecen en entradas antiguas describen el momento de aquella revisión; no sustituyen el estado vigente indicado en este encabezado y en la última sección de validación.

**Estado:** Último código de la rama validado por GitHub Actions **#292**: TypeScript correcto y 44/44 pruebas superadas; CodeQL **#101** completado y SARIF subido tras analizar 25 JS, 24 TS, 14 HTML y 10 workflows. La revisión manual del panel Code Scanning y las pruebas E2E con Premium siguen pendientes. La Edge Function remota está en versión **203**, pero contiene solo `index.ts`, no incluye `canarias-itp.ts` ni las confirmaciones estrictas TPO/alcance de esta rama; conserva un bloque Canarias antiguo. La rama sigue divergida de `main` y PR #28 sigue DRAFT. No se ha desplegado esta rama.

## 1. Reglas de coordinación y dependencias

- Canarias se desarrolla como módulo autonómico aislado y seleccionable dentro del motor Premium existente.
- No se modifica la lógica fiscal ni los datos de Andalucía, Aragón, Asturias o Baleares.
- No se crean roles nuevos. La coordinación corresponde al coordinador general.
- Las dudas transversales y conflictos de calendario se elevan al coordinador; no se atribuyen aprobaciones ni comunicaciones que no hayan ocurrido.
- Antes de tocar el motor compartido o producción deben quedar acreditadas las dependencias de auditoría que haya fijado la coordinación general. El estado recuperado del proyecto señalaba que Andalucía vivienda y Aragón aún tenían verificaciones pendientes; no se da por cerrada ninguna por este documento.
- Todo cambio posterior se hará en rama separada, con pruebas y revisión antes de integración.

## 2. Fuentes oficiales prioritarias

1. **BOE — Decreto Legislativo 1/2009**, texto refundido canario de tributos cedidos, especialmente arts. 17 y 30 a 39 y modificaciones posteriores:  
   https://www.boe.es/buscar/act.php?id=BOC-j-2009-90008&p=20251229&tn=0
2. **BOE — Real Decreto Legislativo 1/1993**, arts. 7, 8, 10, 46 y 49 (hecho imponible, sujeto pasivo, base imponible, comprobación y devengo):  
   https://www.boe.es/buscar/act.php?id=BOE-A-1993-25359&p=20261125&tn=0
3. **BOE — Ley 9/2025, de 23 de diciembre, de Presupuestos Generales de Canarias para 2026**, modificaciones de los arts. 31, 32, 33, 33 bis, 35 y 38 del texto refundido; efectos tributarios desde 1-1-2026 según las disposiciones modificativas:  
   https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-7560
4. **Agencia Tributaria Canaria — Modelo 600** (autoliquidación ITPAJD):  
   https://www3.gobiernodecanarias.org/tributos/atc/w/modelo-600
5. **BOC — Decreto-ley 5/2026, de 27 de julio**, art. 4, modificación del art. 37.2 del texto refundido (AJD de sociedades de garantía recíproca):  
   https://www.boe.es/ccaa/boc/2026/163/j31708-31727.pdf#page=1
6. **Agencia Tributaria Canaria — guía ITPAJD**: material explicativo útil como apoyo, pero no se utilizará para fijar límites cuando esté desactualizado frente a la Ley 9/2025:  
   https://www3.gobiernodecanarias.org/tributos/atc/estatico/asistencia_contribuyente/guias/pdf/guia_completa_itp_y_ajd.pdf

## 3. Primera matriz fiscal contrastada para devengos desde 1-1-2026

### 3.1 Tipo general y tipo general reducido por vivienda habitual — art. 31

- **6,5 %**: tipo general para transmisión ordinaria de inmuebles.
- **7 %**: tipo general en transmisiones de inmuebles realizadas mediante subasta judicial, administrativa o notarial (art. 31.1.f).
- **5 %**: tanto para transmisiones ordinarias (art. 31.1.a) como para las realizadas en subasta (art. 31.1.f), si el inmueble va a constituir vivienda habitual y se cumplen conjuntamente:
  - todos los adquirentes contribuyentes son personas físicas y la vivienda será habitual para todos;
  - base imponible de la vivienda, incluidos garajes y anexos transmitidos conjuntamente en el mismo edificio, ≤ 200.000 €; si hay varios contribuyentes, suma de bases imputables ≤ 200.000 €;
  - el adquirente no es propietario, nudo propietario ni usufructuario de otra vivienda al devengo, salvo que transmita esos bienes/derechos en escritura pública en el plazo de dos años.
- En solidaridad tributaria, el 5 % se aplica solo a la parte proporcional correspondiente a quien cumpla los requisitos; el resto conserva el tipo general aplicable (6,5 % o 7 % en subasta). El límite de 200.000 € se comprueba sobre la base imponible total de la operación gravada, incluidos los garajes y anejos transmitidos conjuntamente; si hay varios contribuyentes, se verifica que la suma de las bases imponibles imputables a todos ellos no supere 200.000 €. Si se transmite solo una cuota indivisa, se toma la base imponible correspondiente a esa cuota transmitida: no debe sustituirse automáticamente por el valor del 100 % del inmueble.

### 3.2 Familia numerosa — art. 32

- **1 %** para vivienda habitual.
- Debe acreditarse la condición legal de familia numerosa.
- Suma de bases imponibles IRPF de los miembros ≤ 46.455 €, incrementada en 18.200 € por cada hijo que exceda del mínimo legal para ser familia numerosa.
- No ser titular de otra vivienda al devengo, salvo transmisión en escritura pública dentro de dos años.

### 3.3 Discapacidad — art. 33

- **1 %** si la vivienda será habitual del adquirente con discapacidad legal, o si concurre en persona por la que se aplica mínimo familiar.
- Grado mínimo: **65 %**.
- Suma de bases imponibles IRPF de adquirentes ≤ 46.455 €, incrementada en 6.825 € por cada persona con derecho a mínimo familiar, excluido el contribuyente.
- Regla de titularidad de otra vivienda: misma condición de no titularidad al devengo o transmisión en escritura pública dentro de dos años.
- El mínimo familiar y vivienda habitual se interpretan conforme al IRPF.

### 3.4 Familia monoparental — art. 33 bis

- **1 %** para vivienda habitual.
- Requiere que el contribuyente y sus descendientes encajen en la definición legal del art. 11-ter del texto refundido.
- Suma de bases imponibles IRPF ≤ 46.455 €, incrementada en 6.825 € por cada persona con derecho a mínimo familiar, excluido el contribuyente.
- Regla de titularidad de otra vivienda: misma condición de no titularidad al devengo o transmisión en escritura pública dentro de dos años.

### 3.5 Vivienda protegida — art. 34

- **0 %** si es vivienda protegida, pública o privada, y constituye la primera vivienda habitual del contribuyente.
- La elegibilidad exige validar calificación administrativa y condición de primera vivienda habitual.

### 3.6 Bonificación de cuota del 20 % — art. 35

Se aplica sobre la cuota resultante del tipo del 5 % previsto en el art. 31.1.a) o f), cuando sea primera vivienda habitual y el contribuyente no haya sido titular propietario, nudo propietario o usufructuario de otro inmueble, y concurra uno de estos supuestos:

- Edad de **40 años o menos** al devengo y suma de las rentas IRPF de los adquirentes ≤ 46.455 €, incrementada en 6.825 € por cada persona con derecho a mínimo familiar, excluido el contribuyente. La renta se determina conforme al art. 17 (base general + base del ahorro); o
- Mujer víctima de violencia de género con orden de protección vigente o sentencia judicial firme.

La bonificación no debe confundirse con un tipo reducido: se calcula después de determinar la cuota del 5 % a la que legalmente se refiere. Para el requisito de renta del art. 35, el propio precepto remite expresamente a la regla de referencia del art. 17: suma de base imponible general y del ahorro. El art. 38.2 se aplica a los límites formulados en función de bases imponibles; no sustituye la definición específica de renta del art. 17 para este requisito.

### 3.7 Operaciones especiales — art. 35 bis

Bonificación del 100 % en supuestos tasados de transmisión de vivienda habitual a entidad financiera acreedora o filial en ejecución de garantía, con permanencia del transmitente mediante arrendamiento con opción de compra de al menos cinco años, con límite de cuota sobre los primeros 100.000 € de base; y supuestos relacionados de arrendamiento/opción y recompra dentro de diez años. No se generaliza a compraventas ordinarias.

### 3.8 AJD — arts. 36, 37 y 38

- Tipo general de documentos notariales: 0,75 %; 1 % cuando se trate de documentos relativos a operaciones sujetas a IGIC o IVA.
- Tipo reducido del **0,40 %** del art. 37.1 para primeras copias de escrituras de adquisición de vivienda habitual que cumplan los requisitos y beneficios referidos por ese precepto. El Decreto-ley 5/2026, art. 4 (BOC 163, 14/08/2026), modificó únicamente el apartado 2 del art. 37 para suprimir el requisito de domicilio social canario de las sociedades de garantía recíproca, con efectos desde el 15/08/2026; no alteró el tipo del 0,40 % del apartado 1.
- El módulo de esta rama calcula exclusivamente TPO. No calcula AJD ni sustituye la clasificación previa de operaciones sujetas a IGIC/IVA; estos casos quedan pendientes de un flujo específico y no deben recibir automáticamente una estimación TPO.
- La solicitud de tipos reducidos y bonificaciones exige certificación acreditativa de los requisitos (art. 38).
- Para los límites de los arts. 32, 33 y 33 bis se utiliza la parte general del período impositivo del año natural anterior al devengo (art. 38.2), agregando las personas que indica cada artículo.
- Vivienda habitual: concepto del art. 41 bis del Reglamento del IRPF.

## 4. Advertencias de diseño fiscal

- No usar la antigua cifra de 150.000 € como límite general del 5 %: la Ley 9/2025 lo eleva a 200.000 € para el régimen aplicable desde 2026.
- No copiar reglas de Andalucía ni de otras CCAA.
- La guía ATC histórica puede contener umbrales anteriores; prevalece la norma vigente publicada oficialmente.
- La bonificación del 20 % no es un tipo del 4 % automático. Es una bonificación de cuota con condiciones propias.
- La opción de compra del art. 31.1.c no es una compraventa definitiva: aunque la norma contempla 1 % general y 0 % condicionado, el cálculo se mantiene bloqueado hasta parametrizar su hecho imponible y base estatal.
- El art. 35 bis contempla supuestos muy específicos vinculados a dación en pago a entidad financiera, arrendamiento con opción de compra y posterior recompra; solo se implementarán si el caso se incorpora expresamente al alcance y se cumplen todos los requisitos legales.
- Plazo general de presentación de la autoliquidación ITPAJD en Canarias: un mes desde que se cause el acto o contrato (art. 39). Debe mostrarse como plazo orientativo sujeto a la fecha y naturaleza exactas del hecho imponible.
- Base imponible inmobiliaria (art. 10 del RDL 1/1993): valor de referencia catastral a la fecha de devengo, salvo que el valor declarado o el precio pactado sean superiores, en cuyo caso se toma la mayor magnitud. Si no existe valor de referencia o no puede certificarse, se toma la mayor entre valor declarado, precio pactado y valor de mercado. El valor de referencia puede impugnarse por los cauces legales al recurrir liquidación o solicitar rectificación de autoliquidación.
- No convertir las islas en regímenes tributarios distintos sin una norma que lo justifique. La selección de isla/municipio puede servir para localizar datos del inmueble, pero los tipos autonómicos deben aplicarse por el punto de conexión legal, no por una diferencia insular inventada.
- Separar operaciones sujetas a TPO de primeras entregas sujetas a IGIC y AJD, y revisar supuestos de renuncia a exención, promotor, empresario y operación mixta. No estimar ITP si la operación está sujeta a IGIC/IVA sin resolver previamente su calificación.

## 5. Datos que deberá solicitar el simulador Premium

- Fecha de devengo y fecha de escritura/contrato.
- Municipio e isla del inmueble y localización catastral.
- Naturaleza urbana/rústica, uso y condición de vivienda.
- Operación entre particulares o intervención de empresario/promotor.
- Precio pactado, valor de referencia catastral y demás datos relevantes para fijar la base imponible conforme al art. 10 TRLITPAJD.
- Número de adquirentes, condición de persona física/jurídica y porcentaje de adquisición de cada uno.
- Naturaleza del derecho adquirido: el flujo Premium de Canarias exige pleno dominio de la participación adquirida; usufructo y nuda propiedad se derivan a valoración separada.
- Si se incluyen garajes o anejos en la base del tipo del 5 %, confirmar que se transmiten conjuntamente y están situados en el mismo edificio; quedan fuera los anejos situados en otro edificio o transmitidos por separado.
- Si será vivienda habitual para cada adquirente y datos de ocupación.
- Titularidad previa: pleno dominio, nuda propiedad o usufructo; y eventual transmisión en dos años.
- Familia numerosa, discapacidad ≥65 %, familia monoparental, edad y supuesto de violencia de género cuando proceda.
- Bases imponibles generales del IRPF del año natural anterior al devengo del grupo que corresponda a cada beneficio: miembros de familia numerosa (art. 32), adquirentes (art. 33) o miembros de familia monoparental (art. 33 bis), además de composición familiar y justificantes.
- Bases imponibles general y del ahorro del IRPF de todos los adquirentes, separadas, del mismo año natural anterior al devengo, para calcular la renta conjunta del art. 35 conforme al art. 17. La base general del art. 35 se solicita en un campo separado porque el grupo de personas puede diferir del utilizado en los arts. 32, 33 y 33 bis.
- Calificación de vivienda protegida y acreditación de primera vivienda habitual.
- Si procede AJD, información de la escritura y si la operación está sujeta a IGIC/IVA.

## 6. Plazo, devengo y base imponible estatal

- El impuesto se devenga, en TPO, el día en que se realiza el acto o contrato gravado (art. 49 RDL 1/1993).
- El plazo general de presentación en Canarias es de un mes desde el acto o contrato (art. 39 del Decreto Legislativo 1/2009).
- Si se incumple posteriormente un requisito de un beneficio fiscal, debe presentarse la declaración correspondiente dentro de un mes desde el día siguiente al hecho determinante y una autoliquidación complementaria por la cuota dejada de ingresar, más intereses de demora (art. 39).
- La base imponible de inmuebles se determina por el art. 10 RDL 1/1993: valor de referencia a fecha de devengo, salvo que valor declarado o precio pactado sea superior; si no existe valor de referencia certificado, mayor entre valor declarado, precio pactado y valor de mercado.
- El valor de referencia no se sustituye automáticamente por una tasación privada; su impugnación sigue el procedimiento legal de rectificación o recurso.

## 7. Motor de cálculo — orden obligatorio

1. Determinar territorio de tributación por punto de conexión legal.
2. Clasificar la operación: TPO, IGIC/IVA y AJD; bloquear el cálculo si falta información esencial.
3. Determinar devengo y versión normativa temporal.
4. Determinar base imponible conforme a la normativa estatal vigente, incluidos valor de referencia y reglas especiales cuando proceda.
5. Distribuir base y cuota por adquirente/porcentaje cuando existan varios.
6. La interfaz actual admite un único perfil de beneficio por simulación. Si los adquirentes tienen beneficios distintos (por ejemplo, familia numerosa, discapacidad o VPO), deben hacerse cálculos separados por la base/participación de cada adquirente y sumar las cuotas; no se deben mezclar perfiles distintos en una sola entrada. La participación no beneficiaria no hereda automáticamente el tipo personal del otro adquirente: se mantiene al tipo general hasta comprobar y calcular por separado si esa persona reúne los requisitos del 5 % del art. 31.1.a/f.
7. Comprobar cada beneficio por separado y guardar resultado de cada requisito.
8. Resolver compatibilidades y evitar doble aplicación.
9. Calcular cuota, bonificaciones y AJD cuando corresponda.
10. Mostrar desglose, norma, artículo, fecha de vigencia, datos usados, documentos pendientes y advertencias.
11. No presentar el resultado como liquidación oficial ni presentar el modelo en nombre del usuario sin flujo autorizado.

## 8. Casos mínimos de prueba

- Tipo general 6,5 %.
- Subasta general 7 % y subasta con vivienda habitual elegible al 5 %.
- Constitución de opción de compra: bloqueo manual para no confundirla con compraventa.
- Vivienda habitual ≤ 200.000 € y todos los requisitos del 5 %.
- Base exactamente 200.000 € y 200.000,01 €.
- Varios adquirentes y límite agregado.
- Titularidad previa y transmisión en escritura pública dentro de dos años.
- Familia numerosa en el límite de renta y un euro por encima.
- Discapacidad del 64,99 % y del 65 %.
- Familia monoparental válida y no válida según art. 11-ter.
- Vivienda protegida de primera vivienda habitual y supuestos que no cumplen.
- Bonificación 20 %: edad 40 y 41 años; renta en límite y por encima; mujer víctima con documentación exigida.
- Adquirentes con porcentajes distintos y aplicación proporcional.
- AJD general, operación IGIC/IVA y AJD reducido del 0,40 %.
- Fecha de devengo 31-12-2025 frente a 1-1-2026.
- Operación sujeta a IGIC/IVA, promotor y renuncia a exención.
- Valor de referencia superior/inferior al precio, inexistente o impugnado.
- Datos incompletos, valores nulos, importes negativos, redondeos y decimales.

## 9. Criterios de aceptación antes de producción

- Revisión jurídica completa de los arts. 10 y concordantes del TRLITPAJD y arts. 30–38 del texto canario, incluida normativa estatal de vivienda habitual.
- Contraste de todas las modificaciones posteriores a la consolidación consultada.
- Matriz de reglas con pruebas automatizadas y casos frontera.
- Separación de cálculo por adquirente y compatibilidades verificadas.
- Pruebas Free/Premium, autenticación JWT y autorización server-side.
- RLS y seguridad Supabase revisadas; CodeQL y workflows verdes.
- Revisión de regresión de comunidades ya existentes.
- Pull request revisable; no integrar directamente a main.
- Lista final de tareas manuales inevitables para el cierre.

**Estado de este documento:** protocolo, matriz normativa contrastada con el texto consolidado del BOE actualizado a 29/12/2025 y la Ley 9/2025, e implementación autonómica aislada en rama de trabajo. No equivale a dictamen jurídico ni autoriza el despliegue; quedan pendientes la revisión técnica del coordinador y la validación real de Supabase.


## 10. Implementación aislada en curso

Se ha trabajado únicamente en las reglas y controles identificados como Canarias dentro del motor Premium de ITP de vivienda. Los cambios se mantienen en la rama `feature/canarias-itp-vivienda-protocol` y no se han integrado en `main`.

- Tipo general del 6,5 % y tipo del 7 % para subastas judiciales, administrativas o notariales.
- Tipo reducido del 5 % con prorrateo de la participación elegible y límite de base imponible de 200.000 €.
- Tipos del 1 % para familia numerosa, discapacidad ≥65 % y familia monoparental, con sus límites de renta y prorrateo por contribuyente.
- Tipo del 0 % para vivienda protegida que sea primera vivienda habitual.
- Bonificación del 20 % de cuota del art. 35, con control separado de la ausencia de titularidad sobre cualquier otro bien inmueble y suma de bases general + ahorro para el límite de renta (arts. 17 y 35).
- Casos de opción de compra (art. 31.1.c) y operaciones del art. 35 bis derivados a revisión manual para impedir que se calculen como compraventas ordinarias.
- Campos canarios nuevos en el formulario y transmisión de sus datos al servidor.
- Suite de pruebas específica de Canarias ejecutada contra el módulo fiscal aislado: límites, prorrateos, VPO, subastas, bonificación del 20 %, compatibilidad de beneficios y validaciones de entrada.

**Límites actuales:** GitHub Actions #191 completó correctamente la comprobación TypeScript y **28 pruebas**, con 0 fallos, sobre el commit de código `9a1109f7a5fee9fa0ecae22ace606b7523ed91fe`. Después se añadieron validaciones directas y dos regresiones adicionales; la suite actual contiene 32 pruebas, pero todavía no existe una ejecución verificable de esa versión ampliada. La cobertura incluye los tipos generales y reducidos, subastas, prorrateo de participaciones, beneficios personales, bonificación del art. 35 y no acumulación indebida de beneficios. CodeQL específico de esta PR y validación real del endpoint Supabase siguen pendientes. La versión parametrizada se limita a devengos del 01/01/2026 al 10/12/2026; las fechas fuera de ese intervalo se bloquean para revisión normativa. La PR sigue en borrador; la integración, el despliegue y la comprobación real del flujo Premium siguen pendientes.

**Aislamiento:** los archivos comunes de formulario, cliente y Edge Function solo contienen modificaciones en los controles o bloque lógico de Canarias; no se han alterado reglas de las demás comunidades. No se han modificado la base de datos, roles, autenticación ni producción.


### Revisión adicional v1.2 — 10/12/2026
- El tipo del 5 % del artículo 31.1.a y f queda condicionado a una confirmación expresa de que todos los adquirentes son personas físicas y que el inmueble será vivienda habitual de todos ellos.
- Se añade el control visible de esa condición en el formulario Canarias, su transmisión al servidor y la comprobación en el módulo autonómico.
- Si no se confirma, se conserva el tipo general (6,5 %, o 7 % en subasta) y se explica el motivo; no se presume el requisito.
- Prueba de regresión añadida para el escenario ordinario y el de subasta sin confirmación.
- Fundamento: texto consolidado del Decreto Legislativo 1/2009, art. 31.1.a y f, redacción con efectos desde 1/1/2026.


### Revisión de validaciones condicionales — 10/12/2026
- La Edge Function solo exige renta familiar, renta por discapacidad/monoparentalidad y datos de edad/renta del art. 35 cuando la operación es vivienda habitual, existe participación elegible y se cumplen las condiciones previas que permiten considerar el beneficio.
- La bonificación del 20 % del art. 35 queda condicionada primero a la posibilidad real del tipo del 5 % del art. 31; se evitan errores de bloqueo por datos que no afectan al supuesto.
- Se incorporan pruebas de regresión estáticas para las condiciones de validación.


### Control adicional de adquirentes con perfiles diferentes — 10/12/2026
- Se ha añadido una advertencia visible en el formulario Canarias: una simulación representa un único perfil de beneficio.
- Cuando varios adquirentes tengan beneficios personales distintos, deben calcularse por separado sobre la base correspondiente a cada participación y sumarse las cuotas. La advertencia evita presentar como cálculo individualizado una operación agregada que el formulario actual no puede modelar con perfiles simultáneos.
- No se ha modificado la lógica de otras comunidades ni el esquema de datos compartido.


### Revisión de validación de servidor y precisión del límite — 10/12/2026
- La Edge Function valida para Canarias que la edad se exprese en años completos y dentro del rango 0–120.
- Se rechazan importes de renta negativos distintos del marcador interno de campo vacío (-1), así como declaraciones incompatibles de no titularidad y transmisión de vivienda anterior.
- Se amplían las pruebas a 19 casos: límites temporales, base en el umbral y un céntimo por encima, participación 0 %/100 %, subasta con y sin tipo reducido y validaciones de datos.
- Precisión del artículo 31.1.a/f: el umbral se contrasta con la base imponible total de la operación gravada, incluidos anejos transmitidos conjuntamente, y con la suma de bases imputables si hay varios contribuyentes. Si solo se transmite una cuota indivisa, la base corresponde a esa cuota; no se sustituye por el valor del 100 % del inmueble.
- La ejecución GitHub Actions #77 finalizó correctamente: TypeScript y 19 pruebas superadas, 0 fallidas.
- La rama sigue sin integrar y sin desplegar. La función remota de Supabase no se ha actualizado.


### Revisión jurídica de la renta para la bonificación del art. 35 — 10/12/2026
- El art. 35.1.a remite expresamente al concepto de renta del art. 17: suma de la base imponible general y la base imponible del ahorro de los adquirentes.
- El art. 38.2 dispone tomar la parte general para los límites formulados en función de bases imponibles, todos referidos al período impositivo del año natural anterior al devengo. El requisito específico del art. 35 está redactado como renta y remite expresamente al art. 17, por lo que suma base general y ahorro de todos los adquirentes de ese mismo período. Se separa la base general del art. 35 porque el grupo de adquirentes puede diferir del grupo familiar computado para otros beneficios.
- Los límites de los arts. 32, 33 y 33 bis utilizan solo la base general del mismo año natural anterior al devengo, conforme al art. 38.2, y agregan los sujetos indicados en cada precepto; no se reutiliza el total general + ahorro del art. 35.
- Se añadió regresión con renta total exactamente en 46.455 € y otro caso que supera el límite en 0,01 €.
- GitHub Actions #93: TypeScript correcto y 20 pruebas superadas, 0 fallidas.


### Avisos de documentación y presentación en el resultado — 10/12/2026
- Cuando se aplica un tipo reducido o bonificación, el resultado recuerda la certificación acreditativa exigida por el art. 38.1.
- Todos los resultados Canarias muestran el plazo general de un mes para presentar la autoliquidación del Modelo 600 desde que se cause el acto o contrato (art. 39.1).
- Si se incumple posteriormente un requisito, el aviso diferencia la regularización del art. 39.2: declaración y autoliquidación complementaria dentro de un mes desde el día siguiente al hecho determinante, con intereses.
- El bloque Canarias del formulario incluye enlaces directos al texto consolidado del Decreto Legislativo 1/2009 y al Decreto-ley 5/2026. Se aclara que este último modifica el art. 37.2 (AJD para sociedades de garantía recíproca), no el tipo reducido de adquisición de vivienda habitual del art. 37.1.
- GitHub Actions #132: TypeScript correcto y 20 pruebas superadas, 0 fallidas.


### Clasificación previa de la operación en Canarias
- La interfaz aclara que esta calculadora se limita a segundas y ulteriores entregas de viviendas usadas sujetas a TPO.
- La interfaz informa expresamente del concepto de vivienda habitual del art. 41 bis del Reglamento del IRPF: ocupación efectiva y permanente en un máximo de 12 meses desde la adquisición o terminación de las obras y mantenimiento durante al menos 3 años, salvo excepciones legales. El control general de compromiso de residencia habitual del simulador Premium debe permanecer activado para aplicar los beneficios que lo exigen.
- La calculadora gratuita excluye además las adquisiciones mediante subasta judicial, administrativa o notarial: el tipo general del art. 31.1.f es del 7 %, mientras que el 5 % exige verificar requisitos adicionales. Premium sí recoge el indicador de subasta y aplica el tipo correspondiente; Free exige una confirmación expresa de que no se trata de una subasta para evitar devolver por defecto el 6,5 % ordinario.
- Las primeras entregas sujetas a IGIC, las segundas o ulteriores entregas que tributen por IGIC (incluida la renuncia a la exención), las operaciones con AJD y los supuestos especiales deben clasificarse y calcularse por separado; no se debe devolver una estimación TPO por defecto.


### Individualización de requisitos personales — 10/12/2026
- Para los arts. 34 y 35, el formulario solicita por separado si la primera vivienda habitual corresponde al contribuyente cuya participación se está evaluando; no se reutiliza la casilla genérica de otras CCAA.
- Para el art. 35, la edad (40 años o menos) corresponde al contribuyente que solicita la bonificación, no a su cónyuge o pareja. La renta computable sigue sumando las bases general y del ahorro de todos los adquirentes.
- La declaración de no titularidad de ningún otro inmueble, exigida para el art. 35, también acredita la ausencia de otra vivienda requerida para el 5 % del art. 31 y los tipos del 1 % de los arts. 32, 33 y 33 bis.
- Se rechazan declaraciones incompatibles entre afirmar que no se ha sido titular de otra vivienda/inmueble y marcar que se transmitirá una vivienda anterior dentro de dos años.


### Validación condicional del art. 35 — 10/12/2026
- La edad y la base del ahorro solo se solicitan cuando la bonificación del art. 35 puede ser el beneficio aplicable.
- No se piden datos de edad/ahorro si ya procede el 1 % por familia numerosa, discapacidad o familia monoparental, ni el 0 % de vivienda protegida.
- Si la base general de todos los adquirentes, introducida en el campo específico del art. 35, ya supera por sí sola el límite, no se piden edad ni base del ahorro porque el requisito económico no puede cumplirse.
- Si la base general está dentro del límite, se solicita también la base del ahorro y se compara la suma de ambas.
- La bonificación del 20 % se prueba también sobre la cuota al 5 % de una transmisión en subasta (art. 31.1.f en relación con el art. 35).
- GitHub Actions #182: comprobación TypeScript correcta y 21 pruebas superadas, 0 fallidas.


### Prioridad de beneficios y entradas condicionales — 10/12/2026
- La comprobación previa determina si realmente procede el art. 35 antes de exigir edad o base del ahorro.
- Si se aplica el tipo del 1 % por familia numerosa, discapacidad o familia monoparental, o el 0 % por vivienda protegida, no se solicitan datos de edad/ahorro que no afectan al resultado.
- Si la base general de todos los adquirentes para el art. 35 ya excede el límite, tampoco se solicitan esos datos; si el mínimo familiar eleva el límite, se solicita la base del ahorro para completar la suma.
- Se ha probado la bonificación del 20 % en subasta y el bloqueo de supuestos especiales.
- El enlace al Decreto-ley 5/2026 del formulario apunta al PDF oficial firmado, no a la transcripción HTML no oficial.
- GitHub Actions #182: comprobación TypeScript correcta y 21 pruebas superadas, 0 fallidas.


### Auditoría jurídica y regresión vigente — 10/12/2026
- Revisión directa del texto consolidado del BOE, con última actualización publicada el 29/12/2025 y efectos de los cambios de la Ley 9/2025 desde 01/01/2026.
- Art. 35.1.a: se mantiene el cómputo conjunto de las bases imponibles general y del ahorro de todos los adquirentes, porque el precepto remite expresamente al concepto de «renta» del art. 17. No se extiende esa regla a los límites de los arts. 32, 33 y 33 bis: el art. 38.2 ordena tomar la parte general cuando el límite se formula en función de bases imponibles.
- Art. 31.1.a y f: tipo general 6,5 % para inmuebles y 7 % para subastas; el 5 % requiere vivienda habitual, todos los adquirentes personas físicas y habituales, base total de transmisión (incluidos anejos conjuntos) ≤ 200.000 € y ausencia de otra vivienda o transmisión de la anterior en escritura pública dentro de dos años. Se mantiene el prorrateo por la participación que cumple los requisitos.
- Art. 32: límite general 46.455 € incrementado en 18.200 € por cada hijo que exceda del mínimo legal de familia numerosa. Arts. 33 y 33 bis: límite general 46.455 € incrementado en 6.825 € por cada persona con derecho al mínimo familiar, excluido el contribuyente.
- Art. 34: 0 % para vivienda protegida que constituya la primera vivienda habitual del contribuyente; no se añade un límite de 200.000 € ni un requisito de ausencia de otros inmuebles que el precepto no establece.
- Art. 35: bonificación del 20 % solo sobre la cuota al 5 % de la participación elegible, con primera vivienda habitual, ausencia de titularidad sobre otro bien inmueble y edad/renta o condición legal de mujer víctima de violencia de género. La vía de edad exige edad ≤ 40 y renta total conforme al art. 17.
- La revisión confirma que AJD, IGIC/IVA, opción de compra y operaciones del art. 35 bis no deben recibir una cuota TPO ordinaria por defecto; se clasifican o derivan a cálculo/revisión separada.
- GitHub Actions #160: comprobación TypeScript correcta y **21 pruebas superadas, 0 fallidas**.
- Estado: PR #28 sigue en borrador, sin merge y sin despliegue. Esta auditoría no autoriza cambios en otras CCAA ni en la calculadora de vehículos.


### Base imponible estatal — referencia vigente
- La parte autonómica recibe la base calculada por el motor compartido. Se documenta como marco estatal el Real Decreto Legislativo 1/1993, especialmente arts. 7, 8, 10, 46 y 49.
- El enlace estatal del formulario apunta al texto consolidado actualizado a 25/11/2026. La modificación estatal de noviembre relativa a una exención específica de AJD no altera el cálculo de TPO de vivienda usada.

### Ajuste de edad mínima del art. 35
- El campo de edad usa `-1` exclusivamente como marcador de dato no informado. La edad `0` se conserva como valor válido: la ley exige tener 40 años o menos y no establece edad mínima. Se añade una prueba de regresión para evitar que el formulario convierta una edad cero en dato ausente.


### Separación de grupos de renta — 10/12/2026
- Todos los límites se refieren al período impositivo del año natural anterior al devengo, conforme al art. 38.2.
- Para los arts. 32, 33 y 33 bis se usa la parte general, pero el grupo cuya base se agrega cambia según el beneficio: familia numerosa, adquirentes o familia monoparental.
- Para el art. 35 se agrega la base general y la base del ahorro de todos los adquirentes, conforme a los arts. 35.1.a y 17.
- Por esa diferencia de población, el formulario y el servidor mantienen un campo general para los arts. 32/33/33 bis y otro campo general específico para el conjunto de adquirentes del art. 35; ambos corresponden al mismo año natural.
- La prueba de regresión verifica que una renta familiar que impide el 1 % no bloquee el art. 35 cuando la suma de bases de los adquirentes sí cumple el límite.
- GitHub Actions #182: TypeScript correcto y 21 pruebas superadas, 0 fallidas.


### Integración de grupos de renta — validación CI #182
- El período fiscal es el mismo: año natural anterior al devengo (art. 38.2).
- Se conserva una base general para el grupo que corresponda a los arts. 32, 33 y 33 bis y otra base general para todos los adquirentes del art. 35, porque el colectivo que se suma puede ser distinto.
- El art. 35 suma la base general y la base del ahorro de todos los adquirentes; los otros límites computan solo la parte general del grupo que señala cada artículo.
- Se añadió una regresión en la que la renta del grupo familiar no permite el tipo del 1 %, pero la renta de los adquirentes sí permite la bonificación del 20 % del art. 35.
- GitHub Actions #182: comprobación TypeScript correcta y 21 pruebas superadas, 0 fallidas.

### Regresión jurídica adicional — 10/12/2026
- Se amplía la suite de Canarias de 23 a **25 pruebas**.
- Nueva prueba: el límite de 200.000 € pertenece al tipo del 5 % del art. 31 y no se traslada a los tipos personales del 1 % de los arts. 32, 33 y 33 bis; se verifica familia numerosa con base de 250.000 € y cuota del 1 %, cumpliendo el resto de requisitos.
- Nueva prueba: la bonificación del 20 % del art. 35 por mujer víctima de violencia de género con orden de protección vigente o sentencia judicial firme no está condicionada a edad ni al límite de renta previsto para la vía alternativa de edad; se verifica sin edad ni bases IRPF declaradas.
- GitHub Actions run **48490788110**: TypeScript correcto y **25 pruebas superadas, 0 fallidas**.
- Head de rama: `11564a3fe8fd019ddb6e8a7eff8f17a8af0355cf`. No se ha desplegado ni integrado.

### Ampliación de regresión fiscal — 10/12/2026
- Suite ampliada de 25 a **27 pruebas**.
- Se añade prueba de tipo del 1 % de familia numerosa en subasta: el 1 % se aplica a la participación elegible y el resto conserva el 7 % general; el beneficio personal no hereda el requisito de todos los adquirentes propio del 5 % del art. 31.
- Se añade prueba de vivienda protegida con base superior a 200.000 €: el art. 34 aplica el 0 % a la participación elegible y el resto conserva el tipo general, sin trasladar el límite del art. 31 al art. 34.
- GitHub Actions #189 (run `48491485986`): comprobación TypeScript correcta y **27 pruebas superadas, 0 fallidas**.
- El commit posterior `e7ab2a22d48c1ef629f259d78f829dcf99f641bb` solo documenta la cobertura ampliada en el workflow; no cambia el motor ni los tests.
- Comprobación del proyecto Supabase remoto: la función `premium-itp-housing-calculate` está activa en versión 200 y su código desplegado no contiene todavía el módulo Canarias de esta rama. No se ha desplegado ni modificado la función remota.
- Estado: pendiente CodeQL/revisión de seguridad independiente, prueba real del endpoint con usuario Premium de prueba y aprobación del coordinador. No integrar ni desplegar desde esta rama divergente.

### Compatibilidad de beneficios — no acumulación indebida — 10/12/2026
- Suite ampliada de 27 a **28 pruebas**.
- Nueva regresión: la bonificación del 20 % del art. 35 solo reduce la cuota calculada al 5 % del art. 31; no se aplica encima del tipo personal del 1 % del art. 32. Con familia numerosa elegible y además vía de violencia de género marcada, prevalece el 1 % y no se acumula una segunda bonificación sobre esa cuota.
- GitHub Actions #191 (run `48491630860`): comprobación TypeScript correcta y **28 pruebas superadas, 0 fallidas**.
- Commit de código probado: `9a1109f7a5fee9fa0ecae22ace606b7523ed91fe`.


### Separación expresa TPO / AJD y auditoría de seguridad — 10/12/2026
- El módulo de Canarias de esta rama calcula exclusivamente TPO de segundas y ulteriores entregas de vivienda usada. No debe mostrar una cuota AJD como si estuviera incluida en el resultado TPO.
- Cuando la operación requiera AJD, debe clasificarse y calcularse en un flujo separado: tipo general del 0,75 % para documentos notariales y tipo del 0,40 % para primeras copias de escrituras de adquisición de vivienda habitual que cumplan los requisitos del art. 37.1; las escrituras relativas a operaciones sujetas a IGIC/IVA tienen el tipo general del 1 % del art. 36. La procedencia de AJD y su base deben verificarse según el documento y el hecho imponible concreto.
- Se añade `.github/workflows/codeql-canarias.yml`, workflow aislado de CodeQL para JavaScript/TypeScript con consultas `security-extended`, limitado a los archivos del simulador Premium de vivienda y su módulo autonómico.
- La existencia del workflow no equivale a una ejecución satisfactoria: debe comprobarse un run completado y revisar sus alertas antes de solicitar integración.
- Fuente normativa oficial: Decreto Legislativo 1/2009, arts. 36, 37 y 38, texto consolidado BOE actualizado a 29/12/2025: https://www.boe.es/buscar/act.php?id=BOC-j-2009-90008&p=20251229&tn=1


### Validación defensiva del módulo autonómico — 10/12/2026
- El módulo de cálculo canario valida de forma autónoma, además de las validaciones de la Edge Function, las tres magnitudes de renta, los contadores de mínimo familiar e hijos adicionales y la edad del contribuyente.
- Se mantiene `-1` únicamente como marcador de dato de renta/edad no informado; no se aceptan rentas negativas reales, edades decimales ni contadores fraccionarios.
- Se añade una prueba unitaria de validación directa del módulo para valores negativos, no finitos, fuera de rango y edad cero válida.
- La suite pasa de 28 a **29 pruebas** tras añadir validación directa del módulo; la ejecución CI de esta nueva versión queda pendiente.
- Commit de endurecimiento: `a7ec194b98e629a894e15bcdea47612473497561`; commit de prueba: `da81373efcd68891b819a8edcd24e03d305a7c69`.
- Nueva prueba de límites del art. 35: 40 años inclusive, 41 años excluido y vía de violencia de género sin datos de edad/renta. Suite actual: **32 pruebas**; pendiente ejecución CI. Commit: `ff416714e7f2be6accc1f8e7bb8e0023402f148b`.


### Confirmación expresa del hecho imponible TPO — 10/12/2026
- Se incorpora una confirmación obligatoria, no premarcada, en la pantalla de Canarias: el usuario debe confirmar que se trata de una segunda o ulterior entrega de vivienda usada sujeta a TPO y no de una operación sujeta a IGIC/IVA o AJD.
- La Edge Function vuelve a validar el booleano de forma estricta y bloquea el cálculo si falta la confirmación; no depende solo del control visual del navegador.
- Se añade una prueba de cálculo bloqueado y otra de integración estática del flujo formulario → cliente → Edge Function.
- Suite actual: **32 pruebas**. La última ejecución CI verificable sigue siendo la de 28 pruebas del run #191; esta ampliación aún requiere ejecución manual de GitHub Actions.
- Commits de esta ampliación: `eee26ed5a070ca8a53e3f00cb88cc0801c1282fd`, `7ea12bff9edb2a8dde9367f4f953d8bd6b733a64`, `14072bc2853092b00e98913174d752c230c23ecd`, `e205764942927e89a0894261db144032de49fbce`, `e478fe94d4c581babfd87e41ed073664295e1474`, `b8b223e2b3c58efc8ccc40386f000247ffaf599d`.


### Regresión de aislamiento de la confirmación TPO — 10/12/2026
- Se añade una prueba estática que verifica que la casilla de confirmación TPO está dentro del bloque exclusivo de Canarias, no aparece premarcada y solo se muestra al seleccionar ese territorio.
- Se verifica que la Edge Function interpreta exclusivamente el booleano literal `true` y que la validación de confirmación está dentro de la rama `region === "canarias"`; valores como la cadena `"true"` no pueden activar la confirmación.
- Suite definida: **33 pruebas**. La nueva prueba está incorporada al archivo Deno, pero todavía no existe una ejecución CI verificable para este commit. No se afirma que la suite completa esté superada.
- Commit de prueba: `e4373fe681eaee84c8e2466339124b3ae7895a75`.
- Estado sin cambios: PR #28 en borrador, sin merge y sin despliegue. La función remota de Supabase continúa sin incorporar este módulo.


### Aviso de clasificación fiscal en la calculadora gratuita — 10/12/2026
- El bloque gratuito que aparece al seleccionar Canarias incluye ahora un aviso visible: la estimación solo contempla segundas y ulteriores entregas sujetas a TPO y excluye primeras entregas sujetas a IGIC, renuncia a la exención y AJD.
- La advertencia no altera la tarifa gratuita ni las reglas de otras comunidades. La confirmación expresa y obligatoria del hecho imponible sigue en el formulario Premium y se valida también en servidor.
- Se añade una prueba estática del aviso y de la separación respecto de la confirmación Premium.
- Suite definida: **34 pruebas**. La prueba está añadida, pero sigue pendiente una ejecución CI verificable del último estado de la rama.
- Commits: `7ccf85bde6cd75a27e3d6238b5a4a15ce68f4929` (interfaz) y `a2fdc1b29be8316e6f11a140ac79c968a4c64357` (prueba).


### Control de compras parciales en la calculadora gratuita — 10/12/2026
- La calculadora gratuita de Canarias no tiene entradas suficientes para separar la base total de la transmisión de las bases individuales ni para prorratear beneficios por adquirente.
- Se añade un bloqueo explícito cuando el usuario desmarca la compra del 100 %: se deriva al simulador avanzado, que sí dispone de participación elegible y aplica el umbral de 200.000 € sobre la base total de la transmisión.
- El control se limita a Canarias; no se modifica el cálculo gratuito de los demás territorios.
- Se añade una prueba estática de regresión para el bloqueo y el estado inicial de la casilla.
- Suite definida: **35 pruebas**; pendiente ejecución CI verificable sobre el último commit.
- Commits: `020d746300f705628b0ff845792c026369c5d111` (control) y `247539fcae7247cea12052fc7bf5a6b839424ce4` (prueba).


### Cobertura de workflows para el motor gratuito — 10/12/2026
- Los filtros de rutas de las acciones de regresión y CodeQL incorporan `itp-vivienda-territorios.js`, ya que contiene la regla gratuita canaria y el bloqueo de adquisiciones parciales.
- Se añade una regresión estática para impedir que futuras modificaciones de ese archivo queden fuera de los disparadores de CI o del análisis CodeQL.
- Suite definida: **36 pruebas**. Aún no hay una ejecución verificable de los workflows sobre la revisión actual; la configuración y las pruebas están incorporadas, no se presentan como ejecutadas.
- Commits: `108262d279ce9cf35366b60b531ad4c61c2307fb`, `93e58d902a3dd8983559028f25dbb058af2a3fa0` y `c5a270c436d416cda55c4fd04e05cb0039f2b61c`.


### Regresión de tarifa gratuita canaria — 10/12/2026
- Se incorpora una prueba estática para asegurar que la tarifa gratuita parte del 6,5 % general y que el 5 % solo se activa cuando se han declarado vivienda habitual, todos los adquirentes personas físicas/habituales, ausencia de otra vivienda y base dentro del límite de 200.000 €.
- La prueba también protege la separación entre la tarifa gratuita simplificada y el motor Premium, que contiene las reglas personales y el prorrateo por participación.
- Suite definida: **37 pruebas**. La nueva prueba está incorporada; falta una ejecución CI verificable de esta revisión.
- Commit: `86ea648a71a9de56a6370db04ea1c43e22bd553b`.


### Flujo gratuito: titularidad previa y compromiso de transmisión — 10/12/2026
- Se han añadido etiquetas visibles a las casillas de Canarias que antes eran controles sin texto asociado.
- La calculadora gratuita exige una declaración conjunta de que todos los adquirentes cumplen individualmente la regla del artículo 31: no ser titulares de otra vivienda o, si lo son, comprometerse a transmitir en escritura pública todas las viviendas o derechos incompatibles dentro de los dos años siguientes al devengo. Si solo algunos cumplen, el 5 % no se aplica automáticamente a toda la base y se deriva a Premium para prorratear participaciones.
- Se evita mezclar declaraciones individuales distintas en una única casilla: la versión gratuita solo aplica el 5 % cuando todos los adquirentes cumplen; los casos mixtos requieren el simulador avanzado.
- El botón de limpiar reinicia también la nueva casilla; los controles siguen dentro del bloque oculto para cualquier territorio distinto de Canarias.
- El tipo del 5 % gratuito se activa con cualquiera de las dos vías de titularidad, siempre que todos los adquirentes sean personas físicas, la vivienda sea habitual para todos y la base total no supere 200.000 €.
- Se añade una prueba estática de interfaz, lógica alternativa, contradicción y reinicio.
- Suite definida: **38 pruebas**. No se afirma que la suite completa esté ejecutada: el CI más reciente verificable continúa siendo el anterior.
- Commits: `06411b72d9b81d5795e22e2160b844f361c97761`, `474bb9da7ae5494eb5e92798c90f704eddfdba31` y `bd83231cfdbd8a5150a69046ef7e45831e25ad25`.


### Confirmación del alcance jurídico de la adquisición Premium — 10/12/2026
- Se incorpora una segunda confirmación expresa, no premarcada e independiente de la sujeción a TPO: la participación adquirida debe corresponder al pleno dominio de la vivienda usada; esto permite adquisiciones de cuota indivisa en pleno dominio, pero deriva usufructos y nuda propiedad a cálculo separado.
- Si se incluyen garajes o anejos en la base de la simulación, el usuario confirma que se transmiten conjuntamente y están situados en el mismo edificio, condición relevante para el límite de 200.000 € del artículo 31.
- Se derivan a cálculo separado la nuda propiedad, el usufructo y los anejos situados en otro edificio o transmitidos por separado; el motor ya no los tratará como una compraventa ordinaria de plena propiedad. La confirmación admite adquirir una cuota indivisa siempre que el derecho adquirido sobre esa cuota sea pleno dominio.
- La validación se realiza en tres capas: formulario Canarias, payload del cliente y Edge Function, que exige el booleano literal `true`. El módulo fiscal independiente también falla de forma cerrada si no se confirma.
- Se añaden dos pruebas Deno: bloqueo del supuesto fuera de alcance y comprobación de conexión estricta de la casilla.
- Suite definida: **40 pruebas**; pendiente ejecución CI verificable sobre el último commit.
- Commits: `de381a65e2f92c02533d143d789a8cd473bf377a`, `d9abbbad401953f7fc5562d353992bce163fe03e`, `4fb5cc79c0d88d4a8252d8968ff4e9ac6c430cef`, `d1c4f9f34511c4425cddb94e2c4329a9300acd27`, `bdd3f55a8e12715b118035db5cf70841a81a31b2`, `d6e58668f875c1e1eab81489db2e26bb2e28139e` y `08e7c67ffc59aab067202f75e4a1b984607ab0b7`.


### Precisión de la confirmación de pleno dominio — 10/12/2026
- Se aclara que la confirmación se refiere al derecho transmitido sobre la participación adquirida, no a que el comprador tenga que adquirir el 100 % del inmueble.
- La adquisición de una cuota indivisa en pleno dominio sigue admitida; usufructo y nuda propiedad permanecen fuera del cálculo automático.
- Se actualiza el texto del formulario, el error de validación del motor y la prueba estática correspondiente. La suite sigue en **40 pruebas**.
- Commits: `d61f270df632a57e028032fb47a13c0d0bf947fd`, `0b942d4d09bb8df6d16d80c5d090056b99811e2e`, `b5a10cba2afb5aa66203aa60012a9de5765af48c` y `472b61d334ad7265cd1072b2e3099a68681f4465`.


### Protección de derechos transmitidos en la calculadora gratuita — 10/12/2026
- La versión gratuita de Canarias incorpora también una confirmación expresa, no premarcada, de que la participación adquirida es de pleno dominio de una vivienda usada.
- Si se incluyen anejos en la base, se confirma que se transmiten conjuntamente y están situados en el mismo edificio. Se bloquean usufructos, nuda propiedad y anejos situados en otro edificio o transmitidos por separado para evitar valorarlos como plena propiedad.
- La casilla solo se muestra dentro del bloque Canarias y se reinicia con el botón de limpiar.
- Se añade una prueba estática de integración y bloqueo en la calculadora gratuita.
- Estado histórico de esa revisión inicial: suite definida de 41 pruebas; posteriormente se amplió a 44 y se validó en CI #263 y ejecuciones posteriores.
- Commits: `24f973736f29886f742230888b608f3723dcc370`, `3cf640be1b09a14163a713e5d307941a0cc350fb` y `56036310a8e6fc76e69706b56bc3418aa168b0ad`.


### Confirmación TPO obligatoria en la calculadora gratuita — 10/12/2026
- La calculadora gratuita de Canarias ya no permite obtener una estimación si el usuario no confirma expresamente que se trata de una segunda o ulterior entrega de vivienda usada sujeta a TPO.
- Se evita que una primera entrega sujeta a IGIC, una operación con renuncia a la exención o una escritura sujeta a AJD reciban por defecto una cuota TPO.
- La casilla es exclusiva de Canarias, no está premarcada y se reinicia al limpiar el formulario.
- Se incorpora una prueba estática de integración y bloqueo.
- Suite definida: **42 pruebas**; pendiente ejecución CI verificable.
- Commits: `b9cbc46576cef7d1689c1f4a674c285a5f7b2d31`, `3c21b4ae93c173e748627779f3f55678b7f36538` y `696595ad9fa673b95f96243d73ec02f451d2c7c2`.


### Estado inicial seguro de confirmaciones gratuitas — 10/12/2026
- Las regresiones de la calculadora gratuita verifican expresamente que ni la confirmación de sujeción a TPO ni la confirmación de pleno dominio/anejos aparecen premarcadas.
- La suite se mantiene en **42 pruebas**; se refuerzan las aserciones de dos pruebas existentes.
- Commit: `da608a1e20b2ac1972eb2b4561cdd08fd62d3b34`.


### Compromiso de transmisión de titularidades previas — 10/12/2026
- Se precisa el texto de las casillas Premium y gratuita: si el adquirente es titular de varias viviendas o derechos incompatibles, el compromiso comprende su transmisión en escritura pública dentro del plazo legal de dos años.
- El motor conserva una declaración booleana por participación elegible; no cambia el tipo ni el prorrateo, solo se evita que el texto de la interfaz parezca limitar la obligación a una única vivienda.
- La nota del resultado gratuito y la prueba estática se alinean con el texto actualizado.
- Suite definida: **42 pruebas**.
- Commits: `3d7bc71cc497b66fdac916dc50f0fb2f3547056e` y `6e6b314806d58e56c82221919181f4e1c58f4d11`.


### CI completo de la suite autonómica — 10/12/2026
- GitHub Actions run **#238**: comprobación TypeScript correcta y **42 pruebas superadas, 0 fallidas**.
- Commit validado: `a2f28d5f64ced0e64394407088f63dacdaf231b5`.
- Ejecución: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48507713379
- La primera ejecución #237 detectó dos aserciones estáticas desactualizadas; se corrigieron las referencias al motor gratuito y la condición alternativa de titularidad. La ejecución #238 confirma que la suite completa queda verde.
- CodeQL run **#48** está en curso y todavía no tiene conclusión; no se declara aprobado.
- Estado de integración: PR #28 sigue en borrador, sin merge. La rama sigue divergida de `main` (**312 commits por delante y 141 por detrás**). No se ha desplegado ni modificado la función remota.


### Coherencia de la ventana normativa en Free y Premium — 10/12/2026
- La calculadora Premium canaria ya bloqueaba devengos posteriores al 10/12/2026, fecha hasta la que se ha revisado la versión normativa.
- Se detectó que el motor gratuito solo limitaba el año a 2026 y podía aceptar fechas posteriores al cierre de revisión. Se añade un bloqueo específico de Canarias para fechas posteriores al 10/12/2026.
- Se añade una prueba estática de regresión para impedir que Free vuelva a admitir fechas que Premium rechaza por falta de verificación.
- Suite definida: **43 pruebas**. El último CI #238 validó las 42 pruebas anteriores; la nueva prueba queda pendiente de ejecución CI.
- Commits: `b1efefbcf2c74a628212de7bb5c1fda55d5b4e12` y `153f60d8c9923e42c872f6a0b889235f5b13e382`.


### CI de la revisión actual — 43 pruebas verdes — 10/12/2026
- GitHub Actions run **#240**: TypeScript correcto y **43 pruebas superadas, 0 fallidas**.
- Commit validado: `153f60d8c9923e42c872f6a0b889235f5b13e382`.
- Ejecución: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48507969716
- La prueba adicional confirma que la calculadora gratuita bloquea devengos canarios posteriores al 10/12/2026, igual que Premium.
- CodeQL run **#50** está en curso sobre esta revisión; no se declara aprobado hasta que termine y se revisen los resultados.


### Defensa en profundidad de las confirmaciones — 10/12/2026
- El módulo fiscal canario, además de la Edge Function, exige que las confirmaciones TPO y de alcance sean el booleano literal `true`; no acepta cadenas truthy como `"true"` aunque se invoque directamente.
- Se añaden aserciones unitarias para ambos casos al conjunto existente, que se mantiene en **43 pruebas**.
- Commits: `4c4be430ca8c5e078faade319873c6d0daf4bdb0` y `4e0534dafea685d7386e23bf22f6766ba82f5c4e`.
- La ejecución CI #240 validó la versión inmediatamente anterior con 43 pruebas; la nueva defensa en el módulo requiere confirmación en una nueva ejecución CI.


### CI tras endurecimiento del módulo fiscal — 43 pruebas verdes — 10/12/2026
- GitHub Actions run **#242**: TypeScript correcto y **43 pruebas superadas, 0 fallidas**.
- Commit validado: `4e0534dafea685d7386e23bf22f6766ba82f5c4e`.
- Ejecución: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48508122372
- Se confirma que el módulo fiscal rechaza valores truthy como la cadena `"true"` para las dos confirmaciones obligatorias, además de la validación estricta que ya realiza la Edge Function.
- CodeQL run **#52** está en curso sobre el mismo commit; no se declara aprobado hasta obtener conclusión y revisar alertas.


### Transparencia de beneficios no incluidos en la calculadora gratuita — 10/12/2026
- El resultado gratuito de Canarias explica ahora que solo calcula el tipo general del 6,5 % y, cuando se cumplen sus requisitos, el 5 % del artículo 31.
- Advierte expresamente que no calcula los tipos personales del 1 % (familia numerosa, discapacidad ≥65 % y familia monoparental), el 0 % de vivienda protegida ni la bonificación del 20 % del artículo 35; remite esos supuestos al simulador Premium.
- Se añade una prueba estática para evitar que se elimine esta advertencia.
- Suite definida: **44 pruebas**. El último CI #242 validó 43; la prueba adicional y el aviso requieren nueva ejecución.
- Commits: `137437a17a92c70fc970f64617e6d55f49954a43` y `7b6333d8b2e70669768837772ce1eed336f71387`.


### CI #244: suite de 44 pruebas superada — 10/12/2026
- GitHub Actions run **#244**: TypeScript correcto y **44 pruebas superadas, 0 fallidas**.
- Commit validado: `7b6333d8b2e70669768837772ce1eed336f71387`.
- Ejecución: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48508386129
- La prueba nueva verifica que el resultado gratuito explica expresamente qué tipos y bonificaciones quedan reservados al simulador Premium.
- CodeQL run **#54** está en curso sobre el mismo commit; se mantiene pendiente su conclusión y revisión.


### Requisito de titularidad previa individual para todos los compradores en Free — 10/12/2026
- Se sustituye la antigua pareja de casillas individuales por una declaración única y explícita: **todos** los adquirentes cumplen el requisito de no ser titulares de otra vivienda o, si lo son, transmitir todas las viviendas/derechos incompatibles en escritura pública dentro de dos años.
- La calculadora gratuita ya no puede aplicar el 5 % a toda la base cuando solo una parte de los adquirentes cumple. Si hay situaciones mixtas, deriva a Premium para calcular cada participación.
- Se actualiza el texto del resultado, el reinicio del formulario y las pruebas estáticas; se eliminan referencias a las antiguas casillas.
- GitHub Actions #248 ejecutó **44 pruebas, 44 superadas y 0 fallidas** en el commit `7447eece8cd6970e8a7511250b07c8dbf2d0cd29`: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48508653277
- Se añade una aserción adicional para impedir que vuelvan a aparecer referencias obsoletas; queda pendiente la ejecución CI de esa última aserción.
- Commits: `e316071ed8ef6df243dbd66ab71c369ecd650dde`, `0eb134f59362d180c7cf709e5ab4009214d4db90`, `7447eece8cd6970e8a7511250b07c8dbf2d0cd29` y `1ac799a77e0f002b2039bb87cd8b760d6d2c14f9`.


### CI #249: 44 pruebas superadas tras unificar titularidad de compradores — 10/12/2026
- GitHub Actions run **#249**: TypeScript correcto y **44 pruebas superadas, 0 fallidas**.
- Commit validado: `1ac799a77e0f002b2039bb87cd8b760d6d2c14f9`.
- Ejecución: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48508668335
- Se valida la regla de que Free solo aplica el 5 % si **todos** los adquirentes cumplen individualmente la condición de titularidad; los casos mixtos se derivan a Premium.
- CodeQL run **#59** está en curso sobre el mismo commit.


### Actualización de GitHub Actions a runtimes vigentes — 10/12/2026
- Los logs de CodeQL v3 mostraban la advertencia de deprecación prevista para diciembre de 2026 y de ejecución forzada sobre Node.js 24.
- Se actualiza el workflow canario de análisis a `github/codeql-action/init@v4` y `analyze@v4`, y ambos workflows canarios usan `actions/checkout@v7`.
- Fuente oficial: https://github.blog/changelog/2025-10-28-upcoming-deprecation-of-codeql-action-v3/ (GitHub anuncia CodeQL Action v4 y la deprecación de v3 en diciembre de 2026).
- Referencia oficial de checkout: https://github.com/actions/checkout (v7).
- GitHub Actions run **#250**: TypeScript correcto y **44 pruebas superadas, 0 fallidas** en el commit `9c0a36c726673d6f35b6ee5f0873bad76dca2469`.
- CodeQL run **#60** está analizando con v4; pendiente su conclusión.
- Se añade una aserción estática para evitar volver a v3/checkout v4; requiere ejecución CI posterior.


### Optimización de comprobación de edad para el art. 35 — 10/12/2026
- Si el adquirente tiene más de 40 años, la bonificación del 20 % por la vía de edad ya no es posible; el simulador deja de exigir las bases general y del ahorro que no pueden cambiar ese resultado.
- Con 40 años o menos, y si no prevalece otro beneficio o la base general ya supera el límite, se siguen exigiendo ambas bases de IRPF del conjunto de adquirentes.
- Se pasa la edad al control previo y se añaden regresiones para 40 y 41 años.
- GitHub Actions **#257**: TypeScript correcto y **44 pruebas superadas, 0 fallidas** en el commit `76e9799e6d49a19a69de93257ae4d6ac64fc4e11`.
- Ejecución: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48509208497
- CodeQL v4 **#66** sigue en curso sobre el mismo commit.


### CodeQL v4 #66 completado — 10/12/2026
- GitHub Actions **#66** terminó correctamente con CodeQL Action v4 y checkout v7.
- Se analizaron 25/25 archivos JavaScript, 24/24 TypeScript, 14/14 HTML y 10/10 workflows de GitHub Actions; resultados SARIF subidos correctamente.
- Ejecución: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48509208378
- El log indica que un archivo minificado ajeno a este módulo (`premium-document-upload.js`) se omitió por estar minificado; no es un archivo de Canarias.
- El job terminó en éxito, pero este resultado por sí solo no demuestra que el repositorio tenga cero alertas. La revisión del panel de alertas de Code Scanning queda pendiente porque la integración disponible no permite consultar ese listado.
- La suite de regresión **#257** también está verde: TypeScript correcto y 44/44 pruebas superadas.


### Auditoría de alcance y estado de integración de la PR #28 — 10/12/2026
- La comparación de la PR contra `main` contiene **9 archivos**, todos relacionados con el módulo canario, sus dos motores (gratuito y Premium), el cableado de formulario/Edge Function, pruebas, documentación y workflows.
- La revisión de líneas añadidas/eliminadas no encuentra modificaciones de lógica fiscal de otras CCAA. Los cambios en archivos compartidos se ejecutan únicamente bajo `region === "canarias"`; el motor gratuito también limita sus nuevas validaciones a Canarias.
- Estado de Git: rama **345 commits por delante y 152 por detrás** de `main`; la PR registra 345 commits, 9 archivos, 1.534 adiciones y 39 eliminaciones, y GitHub la marca no mergeable.
- No se rebasea ni fusiona desde este módulo: la integración debe coordinarla el responsable general para no mezclar los trabajos paralelos ni resolver conflictos fuera del alcance de Canarias.
- PR #28 permanece **DRAFT**, abierta, sin merge. La Edge Function remota sigue en la versión anterior; no se ha desplegado.


### Verificación final de integración y producción — 10/12/2026
- Rama: `feature/canarias-itp-vivienda-protocol`; PR #28: **345 commits**, **9 archivos**, **1.534 adiciones** y **39 eliminaciones**.
- Divergencia actual respecto de `main`: **345 por delante y 152 por detrás**; GitHub indica `mergeable: false`.
- PR sigue **DRAFT**, abierta y sin fusionar.
- Supabase Edge Function remota `premium-itp-housing-calculate`: versión **200**, sin importación del módulo Canarias ni campo `canariasTpoConfirmed`. No se ha desplegado.
- Validación de código en rama: CI #257, **44/44 pruebas** y TypeScript correctos; CodeQL v4 #66 completado y SARIF subido. La revisión manual del panel de alertas y la prueba E2E Premium quedan pendientes.


### Revisión normativa adicional: Decreto-ley 5/2026 y AJD — 10/12/2026
- Se ha comprobado el Decreto-ley 5/2026, de 27 de julio, publicado en el BOC n.º 163 de 14/08/2026, y sus modificaciones del Decreto Legislativo 1/2009.
- La modificación localizada en el texto refundido de tributos cedidos afecta al **artículo 37.2 (AJD)**: el tipo del 0,1 % para escrituras de constitución y cancelación de derechos reales de garantía a favor de sociedades de garantía recíproca deja de exigir que estas tengan domicilio social en Canarias. La redacción anterior sí contenía esa condición; la supresión produce efectos desde el 15/08/2026.
- Esta modificación **no altera los tipos TPO de vivienda usada ni los requisitos de los artículos 31 a 35** que calcula este módulo; por tanto, no se cambian los importes del motor ITP residencial por esta norma.
- El artículo 37.1 mantiene el 0,40 % de AJD para los supuestos de adquisición de vivienda habitual enumerados legalmente. Si el producto amplía el alcance a un simulador AJD, deberá incorporar además esta nueva redacción del apartado 2 y su fecha de efectos.
- Fuentes oficiales: BOC/BOE, Decreto-ley 5/2026, artículo 4: https://www.gobiernodecanarias.org/boc/2026/163/2923.html ; PDF oficial: https://www.boe.es/ccaa/boc/2026/163/j31708-31727.pdf#page=14 ; ficha de referencias posteriores del Decreto Legislativo 1/2009: https://www.boe.es/buscar/doc.php?id=BOC-j-2009-90008 ; Ministerio de Hacienda, Tributación Autonómica 2026: https://www.hacienda.gob.es/SGFAL/FinanciacionTerritorial/Autonomica/Capitulo-II-Tributacion-Autonomica-2026.pdf#page=53 .
- Conclusión de alcance: no se modifica código del motor TPO canario por este cambio; queda documentada la revisión para evitar tratar el texto anterior de AJD como plenamente vigente.

### Exclusión de subastas en la calculadora gratuita — 10/12/2026
- Revisión del artículo 31.1.f: el tipo general de las transmisiones inmobiliarias mediante subasta judicial, administrativa o notarial es del 7 %, con posible tipo del 5 % solo si se acreditan todos los requisitos específicos de vivienda habitual, límite de base y titularidad previa.
- La calculadora gratuita no dispone de un flujo suficiente para identificar y tratar todos esos supuestos; ahora exige una confirmación expresa de que la operación no procede de subasta. Si no se confirma, bloquea el cálculo y deriva al simulador Premium, que ya recibe el indicador de subasta.
- El nuevo control se muestra solo en Canarias y se reinicia con el formulario. Se han añadido aserciones estáticas para la interfaz, el bloqueo y el reinicio.
- Commit de código validado: `482a656ff8c018704e12f3ecefc6ff56474167a8`. GitHub Actions **#261**: TypeScript correcto, **44 pruebas superadas y 0 fallidas**. CodeQL **#70** terminó correctamente, analizó 25/25 archivos JavaScript, 24/24 TypeScript, 14/14 HTML y 10/10 workflows, y subió el SARIF. La revisión manual del panel Code Scanning y sus alertas sigue pendiente. Ejecuciones: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48510808714 (CI #261) y https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48510808744 (CodeQL #70).
- Fuente oficial: BOE, Decreto Legislativo 1/2009, art. 31.1.f (tipo general 7 % y reducido 5 % condicionado): https://www.boe.es/buscar/act.php?id=BOC-j-2009-90008&p=20251229&tn=0 .

### Control de enmiendas parlamentarias no incorporadas — 10/12/2026
- Se localizó en el BOP del Parlamento de Canarias n.º 81/2026, dentro del proyecto 11L/PL-0013, una enmienda que proponía tipos del 20 % para grandes tenedores, adquisición de edificios completos y viviendas vacacionales, además de cambios en el artículo 35.
- La publicación de una enmienda no la convierte en norma vigente. La iniciativa culminó en la Ley 7/2026, de 31 de julio, publicada en el BOC n.º 163/2026; el texto promulgado no incorpora una modificación del Decreto Legislativo 1/2009 ni los tipos del 20 % propuestos en aquella enmienda. Por tanto, no se añaden esos tipos al motor ITP de vivienda usada.
- La comprobación de la Ley 7/2026 es adicional a la revisión del Decreto-ley 5/2026, que sí modificó el art. 37.2 AJD pero no los tipos TPO de los arts. 31–35.
- Fuentes oficiales: BOP Canarias n.º 81/2026, proyecto 11L/PL-0013 y enmiendas: https://www.parcan.es/files/pub/bop/11l/2026/081/bo081.pdf ; Ley 7/2026 promulgada, BOC n.º 163/2026: https://www.gobiernodecanarias.org/boc/2026/163/2922.html .

### Requisito temporal de vivienda habitual — 10/12/2026
- Se incorpora a los bloques Canarias gratuito y Premium una nota explicativa del artículo 41 bis del Reglamento del IRPF: ocupación efectiva y permanente dentro de los 12 meses siguientes a la adquisición o finalización de las obras y mantenimiento de la residencia habitual durante un mínimo de tres años, salvo excepciones reglamentarias.
- No se ha creado una regla de cálculo independiente ni se ha alterado el control común de compromiso de residencia; el motor Premium ya exige `residenceCommitment` para los tipos/beneficios de vivienda habitual.
- Se añade una aserción estática para impedir que el texto informativo desaparezca de la interfaz.

### Barrido de novedades normativas posteriores — 10/12/2026
- Se revisaron las disposiciones canarias publicadas después de la Ley 9/2025 que pudieran afectar a la liquidación de vivienda usada: Decreto-ley 5/2026 (BOC 163/14-08-2026), Decreto-ley 6/2026 (BOC 196/30-09-2026), Decreto-ley 7/2026 (BOC 220/04-11-2026), Decreto-ley 8/2026 y Decreto-ley 9/2026 (BOC extraordinario 226/11-11-2026), además de la Ley 7/2026 (BOC 163/14-08-2026).
- Resultado del alcance: solo el Decreto-ley 5/2026 modifica el Decreto Legislativo 1/2009 y lo hace en el art. 37.2 AJD, eliminando el requisito de domicilio social canario para las sociedades de garantía recíproca. No modifica los tipos TPO ni requisitos residenciales de los arts. 31 a 35. El Decreto-ley 8/2026 modifica el Decreto Legislativo 1/1994 (tasas/precios públicos), no el ITPAJD; el Decreto-ley 9/2026 modifica normas de recuperación territorial y agraria de La Palma, no el régimen TPO de vivienda usada. Las medidas de los Decretos-leyes 6 y 7/2026 afectan a medidas extraordinarias energéticas y al sector primario, no a los tipos residenciales de ITP.
- La Ley 7/2026 regula licencias urbanísticas y construcción de viviendas; no introduce los tipos del 20 % que aparecían en una enmienda parlamentaria al proyecto, ni modifica los arts. 31–35 del Decreto Legislativo 1/2009.
- Fuentes oficiales: BOC/BOE DL 8/2026: https://www.boe.es/buscar/doc.php?id=BOC-j-2026-90263 ; BOC/BOE DL 9/2026: https://www.boe.es/buscar/doc.php?id=BOC-j-2026-90264 ; ATC, nota sobre DL 8/2026 y modificación de tasas: https://www3.gobiernodecanarias.org/tributos/atc/avisos-y-novedades?ida=135189631&prnt=936 ; Ley 7/2026: https://www.boe.es/buscar/doc.php?id=BOC-j-2026-90220 ; Modelo 600 ATC, versión 7.6.0 y actualización de límite 200.000 € y edad 40 años: https://www3.gobiernodecanarias.org/tributos/atc/documents/d/agencia-tributaria-canaria/Nota600V760E26.pdf/af526de3-2ec0-87e3-c9e6-99acde042e73?t=1793891917955 .
- No se cambia el motor TPO por estas normas posteriores porque no alteran las reglas residenciales parametrizadas.

### Validación tras la aclaración de vivienda habitual — 10/12/2026
- Último commit de código: `88826b1eb68f82e622f4879dab240d370f44f84d` (explica en los bloques Canarias los plazos del art. 41 bis RIRPF: ocupación efectiva dentro de 12 meses y mantenimiento durante 3 años, salvo excepciones; añade aserción estática).
- GitHub Actions **#263**: TypeScript correcto, **44/44 pruebas superadas, 0 fallidas**. Log final: `44 passed | 0 failed`.
- CodeQL **#72**: finalizado con éxito; escaneó 25/25 archivos JS, 24/24 TS, 14/14 HTML y 10/10 workflows; SARIF cargado y procesado correctamente. Esto confirma la ejecución del análisis, no equivale a afirmar que el panel no tenga alertas. La revisión manual del panel Code Scanning sigue pendiente.
- Ejecuciones: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48512651540 (CI #263) y https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48512651879 (CodeQL #72).
- Los commits posteriores `52cb1a621110e587d99b14616baf22d7ab829ab3` y `c09f84217df83aab7f74243d7080f759f8ffd803` solo actualizan documentación normativa; no alteran código ejecutable.

### Distinción VPO y vivienda asequible incentivada — Ley 7/2026
- La Ley 7/2026 añade el régimen de viviendas asequibles incentivadas y declara expresamente que no son viviendas protegidas ni se someten a su régimen jurídico (art. 33.4 incorporado). Por tanto, la mera calificación como vivienda asequible incentivada no habilita el tipo 0 % del art. 34 del Decreto Legislativo 1/2009.
- Se añade una advertencia junto al control Premium de calificación VPO para que el usuario no marque ese requisito solo por disponer de una calificación de vivienda asequible incentivada. El motor mantiene el requisito de calificación oficial de vivienda protegida y no cambia su fórmula.
- Fuente oficial: Ley 7/2026, BOC 163/14-08-2026, arts. 31 a 33 y especialmente art. 33.4 incorporado: https://www.boe.es/ccaa/boc/2026/163/j31643-31707.pdf .

### Precisión terminológica del hecho imponible — 10/12/2026
- Se sustituye en los textos visibles y mensajes de validación la expresión abreviada «segunda o ulterior entrega» por «segunda o ulterior entrega» (o «segundas y ulteriores entregas»), para dejar claro que el alcance TPO comprende las entregas posteriores a la primera, no exclusivamente la segunda transmisión cronológica.
- Se actualizan las aserciones estáticas correspondientes. No cambia la calificación fiscal ni la fórmula de cálculo.

### Valoración fiscal de inmuebles 2026 — Agencia Tributaria Canaria
- Se incorpora en el bloque Premium de Canarias un enlace a la página oficial de la ATC que recoge los criterios de valoración de inmuebles urbanos y rústicos aplicables en 2026, útil para contrastar el valor de mercado cuando no exista valor de referencia catastral.
- La fórmula del servidor no cambia: cuando existe valor de referencia, toma el mayor entre este, el valor declarado y el precio pactado; cuando no existe, toma el mayor entre valor declarado, precio pactado y valor de mercado introducido. La página de la ATC es una referencia de valoración y no sustituye la consulta individual del valor de referencia catastral.
- Fuente oficial: https://www3.gobiernodecanarias.org/tributos/atc/w/valoraci%C3%B3n-de-inmuebles-urbanos-y-r%C3%BAsticos-a-efectos-tributaros-en-2026 .

### Compromiso temporal expreso en la calculadora gratuita — 10/12/2026
- Se añade una confirmación específica en Free para que todos los adquirentes declaren que ocuparán efectivamente la vivienda dentro de 12 meses y la mantendrán como habitual durante al menos 3 años, salvo excepciones legales del art. 41 bis RIRPF.
- El 5 % gratuito exige ahora esa confirmación además de todos los compradores personas físicas, destino habitual, regla individual de titularidad previa y base total ≤200.000 €. Si no se marca, la estimación general del 6,5 % sigue disponible y se explica por qué no se aplica el tipo reducido.
- La casilla se reinicia con el botón Limpiar. Premium mantiene su control general de compromiso de residencia habitual.

### Precisión sobre garajes y anejos — 10/12/2026
- El artículo 31.1.a incluye garajes y anejos situados en el mismo edificio cuando se transmiten conjuntamente. No exige que tengan la misma finca registral que la vivienda; por ello, el formulario aclara que pueden tener finca registral propia si cumplen simultáneamente edificio común y transmisión conjunta.
- Se excluyen del alcance automático los anejos situados en otro edificio o transmitidos por separado, así como usufructo y nuda propiedad. La base total y el límite de 200.000 € siguen computándose conforme al precepto.

### Perfiles de adquirentes con circunstancias distintas — 10/12/2026
- Se amplía la advertencia Premium: una simulación representa un único perfil y una composición familiar. Si los compradores difieren en tipo de beneficio, edad, titularidad previa, acreditaciones, mínimos familiares o hijos adicionales de familia numerosa, el simulador no combina los beneficios. En cada cálculo la participación no elegible tributa al tipo general; no deben sumarse resultados de simulaciones separadas, porque cada una vuelve a incluir las participaciones restantes al tipo general. El reparto de varios beneficios personales distintos requiere cálculo individual completo por sujeto pasivo y revisión profesional.
- La confirmación Premium de todos los adquirentes para el 5 % también deja explícitos los plazos del art. 41 bis RIRPF: ocupación dentro de 12 meses y permanencia de al menos tres años, salvo excepciones.

### Reinicio de confirmaciones al cambiar de CCAA — 10/12/2026
- Se detectó que las casillas de TPO, alcance de la operación, subasta, habitualidad y titularidad previa podían conservar su estado si el usuario cambiaba a otra comunidad y después regresaba a Canarias.
- Ahora Free y Premium borran los controles y datos específicos de Canarias al salir de esa comunidad. Al volver, el usuario debe confirmar de nuevo el territorio y las condiciones de la operación. No se borran los campos comunes ni los de otras comunidades.
- Se añade una prueba estática para ambos flujos.

### Invalidación de resultados obsoletos — 10/12/2026
- Se detectó que un resultado podía permanecer visible si el usuario cambiaba una casilla de confirmación después de calcular. Free y Premium ahora ocultan el resultado cuando cambia cualquier control específico de Canarias; al cambiar de CCAA también se oculta el resultado y se reinician los controles canarios.
- Se añaden aserciones estáticas para ambos flujos.

### Validación y estado de integración más recientes — 10/12/2026
- GitHub Actions **#292**: TypeScript correcto y **44/44 pruebas superadas, 0 fallidas**. Ejecución: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48514877535 .
- CodeQL **#101**: finalizado correctamente; analizó 25/25 archivos JS, 24/24 TS, 14/14 HTML y 10/10 workflows, exportó y subió SARIF correctamente. Esto no equivale a afirmar que el panel no tenga alertas; su revisión manual sigue pendiente. El extractor omitió el archivo minificado `premium-document-upload.js`, ajeno al trabajo de Canarias. Ejecución: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48514877915 .
- Último commit de pruebas: `eb120ed835194c2539ebe1dad76e567e26cd5ee2`; el último commit posterior `cb58b687aa10ef637927e0d94a7dde67716e1238` solo actualiza documentación. Los últimos cambios ejecutables incluidos en esa validación son los cambios de formularios, reinicio de controles, invalidación de resultados y reglas Canarias de esta rama.
- Comparación actual con `main`: **divergida respecto de `main` (la comparación cambia mientras avanzan otras ramas; GitHub marca estado `diverged` y no mergeable)**, estado `diverged`; GitHub no permite fusionar directamente. La PR #28 sigue **DRAFT**, abierta y sin merge.
- Edge Function remota `premium-itp-housing-calculate`: versión **203**, estado ACTIVE, `verify_jwt=true`, pero solo contiene `index.ts`; no incluye el módulo `canarias-itp.ts` ni los flags `canariasTpoConfirmed` y `canariasPropertyScopeConfirmed`. El bloque Canarias desplegado es una implementación anterior y no equivale a la de esta rama. No se ha desplegado ni modificado desde este trabajo.
- Pendiente: revisión manual de alertas Code Scanning; prueba E2E con cuenta Premium autorizada una vez exista despliegue controlado; estrategia de integración y resolución de divergencia por el coordinador. No integrar ni desplegar directamente.

### Exclusión de opciones de compra y art. 35 bis en Free — 10/12/2026
- Se refuerza la confirmación TPO de la calculadora gratuita para excluir expresamente derechos de opción de compra y supuestos del art. 35 bis, además de primeras entregas sujetas a IGIC, renuncia a exención y operaciones AJD.
- El motor gratuito bloquea esos casos en vez de calcularlos como una compraventa ordinaria. Premium ya identificaba y bloqueaba las opciones y supuestos del art. 35 bis para revisión fiscal específica.
- Se añade una aserción estática para la interfaz y el bloqueo.

### Alcance del negocio jurídico admitido — 10/12/2026
- Se precisa que el cálculo ordinario solo cubre compraventas de viviendas usadas sujetas a TPO; Premium admite además adquisiciones en subasta cuando se marca la casilla específica y aplica el 7 % general o el 5 % reducido si se cumplen los requisitos.
- Quedan fuera del cálculo automático permutas, daciones en pago, aportaciones societarias, extinciones de condominio y otros negocios jurídicos con reglas propias. Free lo advierte en la confirmación TPO; Premium lo incluye en el mismo aviso y mantiene los bloqueos específicos de opción de compra y art. 35 bis.
- Se añaden aserciones estáticas para ambos flujos.

### Tipo cero TPO especial por reposición de vivienda destruida en La Palma — 10/12/2026
- Se detectó una excepción territorial de gran impacto que no estaba contemplada en la primera versión del motor: el art. 6.1.b del Decreto-ley 12/2021, modificado por Ley 6/2021, establece tipo cero en TPO para transmisiones de inmuebles y vehículos en La Palma cuando concurren los requisitos de las medidas de reposición de bienes destruidos por la erupción.
- Para la adquisición de vivienda usada situada en La Palma, el supuesto exige que la participación beneficiaria corresponda a persona física propietaria, usufructuaria o nuda propietaria de una vivienda destruida por la lava, cuya existencia y titularidad pueda acreditar; solo una vivienda por persona; devengo antes del 31/12/2026; y declaración al transmitente antes o simultáneamente a la entrega, incorporada a escritura pública si la hay. La consulta vinculante ATC VHU23/2157 analiza expresamente la adquisición de vivienda nueva o usada y la posible aplicación del tipo cero TPO. Su respuesta añade que la regularización de un tipo cero TPO aplicado previamente a una parcela no impide aplicar un beneficio en una posterior adquisición inmobiliaria si se cumplen todos los requisitos.
- Premium incorpora tres confirmaciones no premarcadas: inmueble adquirido situado en La Palma, adquirente afectado con prueba de titularidad/destrucción y cumplimiento del límite de una vivienda por persona/declaración. Si las tres concurren, aplica el 0 % a la participación elegible; la participación restante se liquida al tipo general. Si el inmueble está en La Palma y el adquirente está afectado pero no confirma todos los requisitos, el motor bloquea el cálculo en lugar de aplicar automáticamente los tipos ordinarios.
- Free no calcula este supuesto: exige confirmar que el inmueble no está en La Palma o que ningún adquirente representado está afectado; en caso contrario deriva a Premium.
- El módulo sigue limitado a vivienda usada sujeta a TPO. Primeras entregas sujetas a IGIC, adquisiciones de solares/parcela para reconstrucción, vehículos, AJD, y regularizaciones del art. 7.2.C del RDL 1/1993 requieren sus propios flujos y quedan fuera de esta calculadora. El art. 4 IGIC del Decreto-ley 12/2021 fue derogado/reordenado por el Decreto Legislativo 1/2025; no se presenta como vigente ni se calcula IGIC. La implementación se apoya en el art. 6 TPO, que no figura derogado, y en el criterio vinculante ATC citado.
- El motor conserva el límite de fechas revisado hasta el 10/12/2026; aunque el régimen especial se extiende a devengos anteriores al 31/12/2026, las fechas posteriores al 10/12/2026 permanecen bloqueadas hasta una nueva revisión normativa.
- Fuentes: Decreto-ley 12/2021, art. 6.1.b: https://www.boe.es/eli/es-cn/dl/2021/09/30/12 ; consulta vinculante ATC VHU23/2157: https://www3.gobiernodecanarias.org/tributos/atc/doctrina-tributaria/detalle-consulta?id=2745847 ; página ATC de medidas por la erupción, actualizada 30/12/2025: https://www3.gobiernodecanarias.org/tributos/atc/medidas-tributarias-por-la-erupci%C3%B3n-volc%C3%A1nica-en-la-palma .
