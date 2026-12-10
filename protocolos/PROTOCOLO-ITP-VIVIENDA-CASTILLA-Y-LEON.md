# Protocolo autonómico — ITP vivienda usada · Castilla y León

**Estado:** investigación e implementación inicial en rama aislada · **Versión:** 0.1 · **Revisión:** 11-12-2026  
**Rama:** `work/castilla-y-leon-itp-housing-v1`

## 1. Alcance y límites

Este protocolo cubre exclusivamente la modalidad de Transmisiones Patrimoniales Onerosas (TPO) por adquisición de vivienda usada situada en Castilla y León dentro del simulador Premium de ITPRF.

No modifica ni despliega cambios de otras comunidades autónomas, ITP de vehículos, ISD, IRPF, pagos, autenticación ni permisos. Los cambios se mantienen en una rama independiente; no se integran en `main` ni se despliegan a producción hasta superar revisión jurídica, pruebas y revisión del coordinador.

## 2. Fuentes normativas y corte temporal

Fuente principal: Decreto Legislativo 1/2013, de 12 de septiembre, texto refundido de las disposiciones legales de Castilla y León en materia de tributos propios y cedidos, especialmente artículos 10, 25 y 28. El texto consolidado del BOE consultado muestra como última actualización publicada la de 14-05-2024; se ha contrastado la Ley 4/2024 y la Ley 2/2025. Se debe comprobar adicionalmente el BOCYL y el BOE para toda modificación posterior y para cada fecha de devengo. El proyecto de medidas tributarias para 2027 está en tramitación parlamentaria a 11-12-2026 y no se aplica como norma vigente.

Fuentes:
- BOE, texto consolidado: https://www.boe.es/buscar/act.php?id=BOCL-h-2013-90254
- Junta de Castilla y León, relación histórica de municipios y entidades locales menores con beneficios fiscales 2024: https://tributos.jcyl.es/web/jcyl/Tributos/es/Plantilla100Detalle/1284190141313/Noticia/1285360694267/_
- Junta de Castilla y León, listado de beneficios fiscales vigente desde 01-01-2026: https://tributos.jcyl.es/web/es/beneficios-fiscales/vigente-desde-01012026.html
- Junta de Castilla y León, información ITP: https://tributos.jcyl.es/web/es/beneficios-fiscales/impuesto-sobre-transmisiones-patrimoniales.html
- BOE, Ley 4/2024, de 9 de mayo: https://www.boe.es/buscar/doc.php?id=BOE-A-2024-14546
- Junta de Castilla y León, Portal Tributario: https://tributos.jcyl.es/

El Proyecto de Ley de Medidas Tributarias, Financieras y Administrativas para 2027 (PL/000003-01, publicado en octubre de 2026 y objeto de tramitación parlamentaria en diciembre) se considera iniciativa parlamentaria, no norma vigente, mientras no conste su aprobación, promulgación y publicación oficial en el BOCYL. Sus anuncios de una reducción del ITP urbano para jóvenes, familias numerosas, discapacidad, violencia machista y VPO no se aplican anticipadamente. Se revisará el texto final y su fecha de efectos antes de liquidar devengos de 2027.

## 3. Tipos TPO identificados

| Supuesto | Tipo |
|---|---:|
| General, hasta 250.000 € de base imponible | 8 % |
| General, exceso de base sobre 250.000 € | 10 % |
| Vivienda habitual: familia numerosa | 4 % |
| Vivienda habitual: discapacidad ≥65 % del adquirente o de miembro de su unidad familiar | 4 % |
| Vivienda habitual: todos los adquirentes menores de 36 años | 4 % |
| Vivienda protegida no exenta de TPO | 4 % |
| Supuesto rural especial para jóvenes | 0,01 % |

El tipo general del 8 % se aplica a los primeros 250.000 € de base imponible y el 10 % a la parte que exceda de ese importe (art. 25.1). El 4 % del artículo 25.3 exige que el inmueble vaya a constituir vivienda habitual y que se cumplan las reglas comunes del artículo 28. El 0,01 % del artículo 25.4 remite a la condición territorial del artículo 7.1.c y requiere todos los requisitos legales; no se concede por una declaración del usuario.

## 4. Reglas comunes de tipos reducidos (art. 28)

- La vivienda habitual se interpreta conforme al concepto y requisitos del IRPF.
- La renta computable es la suma de las bases imponibles totales (general + ahorro), menos el mínimo personal y familiar, de todos los adquirentes o miembros de la unidad familiar que vayan a ocupar la vivienda.
- El límite ordinario es 31.500 €.
- Si el adquirente es titular de familia numerosa, el límite sube a 37.800 € más 6.000 € por cada miembro que exceda del mínimo legal para obtener la condición de familia numerosa.
- El límite de renta se refiere al último período impositivo cuyo plazo reglamentario de declaración hubiera concluido a la fecha del devengo.
- Para familia numerosa o discapacidad, si el adquirente o la unidad familiar titular es propietario de otra vivienda, debe venderse en el plazo máximo de un año desde la adquisición de la nueva.
- Para adquirentes menores de 36 años y para vivienda protegida, la vivienda adquirida debe ser la primera vivienda de cada adquirente.
- La definición autonómica de primera vivienda considera que el contribuyente no disponga ni haya dispuesto de un derecho de plena propiedad igual o superior al 50 % sobre otra vivienda.
- Si se incumplen requisitos posteriores al devengo, procede regularización con intereses y autoliquidación complementaria en el plazo legal de un mes.
- No se ha identificado en los artículos 25 y 28 un requisito general de financiación hipotecaria superior al 50 %; no debe copiarse esa condición de otras comunidades.

## 5. Requisitos específicos

### 5.1 Familia numerosa — 4 %

- Título oficial de familia numerosa vigente.
- Vivienda habitual.
- Límite de renta incrementado conforme al número de miembros que excedan del mínimo legal.
- Si el adquirente titular o unidad familiar es titular de otra vivienda en la fecha de adquisición, venta dentro del año siguiente.
- El simulador exige acreditación del título y, cuando corresponda, fecha de venta.

### 5.2 Discapacidad — 4 %

- Discapacidad legal igual o superior al 65 % del adquirente o de cualquiera de los miembros de su unidad familiar.
- Acreditación oficial.
- Vivienda habitual y límite de renta aplicable.
- Si el adquirente o miembro de la unidad familiar es titular de otra vivienda, venta dentro del año siguiente a la adquisición.
- El motor no da por acreditado el grado por una simple selección de perfil.

### 5.3 Menores de 36 años — 4 %

- Todos los adquirentes deben tener menos de 36 años en la fecha de devengo.
- Debe ser la primera vivienda de cada adquirente según la definición legal de titularidad de plena propiedad igual o superior al 50 % sobre otra vivienda.
- Vivienda habitual.
- Límite de renta común, salvo que corresponda el límite incrementado por titularidad de familia numerosa.
- No se exige la venta de vivienda anterior como vía para convertir en primera vivienda una adquisición que no cumpla la definición legal.

### 5.4 Vivienda protegida — 4 %

- La transmisión debe tributar efectivamente por TPO; si existe exención, no se calcula cuota reducida de TPO.
- Vivienda habitual.
- Primera vivienda de cada adquirente.
- Límite de renta común o incrementado cuando proceda por familia numerosa.
- Se debe conservar calificación/certificación oficial y revisar la eventual exención del artículo 45 del texto refundido estatal.

## 6. Tipo rural del 0,01 %

El artículo 25.4 remite al artículo 7.1.c:
- municipio o entidad local menor con población que no exceda de 10.000 habitantes, con carácter general;
- si dista menos de 30 km de la capital provincial, población que no exceda de 3.000 habitantes;
- valor a efectos del impuesto que grave la adquisición inferior a 150.000 €.

Además, el artículo 25.4 exige que todos los adquirentes sean menores de 36 años; las reglas del artículo 28 añaden primera vivienda para todos y límite de renta. El listado territorial se actualiza anualmente con las cifras oficiales de población y la Junta publica una relación de municipios y entidades locales menores. La Junta publica un apartado vigente desde 01-01-2026; el documento se identifica como relación de municipios y entidades locales menores que a 1-1-2025 exceden de los umbrales, con el padrón oficial de 2025. Debe descargarse el PDF oficial, extraerse íntegramente y cotejarlo con el listado INE de municipios y las entidades locales menores antes de habilitar el 0,01 %. No se reutilizará el listado de 2024 para devengos de 2026.

**Salvaguarda vigente en esta rama:** el tipo del 0,01 % queda bloqueado. Se ha eliminado la confianza en la casilla manual del navegador; el servidor rechaza la declaración de ruralidad enviada por cliente. No se activará hasta incorporar el listado oficial vigente, validar las cifras de población, distancia a capital provincial, entidades locales menores, valor y fecha de devengo.

## 7. Valoración, base imponible y compras parciales

- La base imponible se determina conforme al artículo 10 del texto refundido estatal del ITPAJD y al valor de referencia cuando proceda.
- El umbral general de 250.000 € se aplica a la base imponible de la transmisión.
- El límite territorial de 150.000 € para el supuesto rural se refiere al valor a efectos del impuesto de la vivienda y debe contrastarse con el valor fiscal completo, especialmente en compras parciales.
- El formulario debe distinguir base de la participación transmitida y valor íntegro del inmueble.
- No se introduce un límite de valor general para los tipos reducidos del 4 % donde la norma no lo establece.
- Los supuestos con anejos, múltiples fincas, usufructos, nuda propiedad o valores de referencia de proporciones diferentes requieren análisis específico y no deben recibir un tipo reducido automático si el cálculo no puede separar correctamente sus bases.

## 8. Hallazgos iniciales en el código existente

Antes de esta rama, el formulario ya mostraba campos CYL sin ocultarlos por comunidad y el motor contenía una implementación parcial:
- el tipo general 8 % / 10 % ya existía;
- se contemplaban 4 % familia numerosa, discapacidad, jóvenes y VPO;
- el tipo rural 0,01 % dependía de una casilla del navegador, aunque una salvaguarda intentaba bloquearlo;
- no se validaba la fecha exacta de venta de vivienda anterior;
- el campo de renta convertía una entrada legítima de 0 € en valor vacío;
- la VPO no tenía confirmación específica de ausencia de exención;
- el motor no controlaba de forma uniforme los supuestos de compradores con requisitos distintos.

Esta rama corrige parcialmente esos defectos: campos CYL ocultos fuera de su comunidad; envío de renta cero diferenciado de campo vacío; fecha de venta; confirmación de VPO no exenta; bloqueo de declaración territorial manual; controles conservadores de compradores y primera vivienda.

## 9. Anejos y supuestos que requieren investigación adicional

No se aplicará automáticamente el 4 % o el 0,01 % a operaciones con garajes, trasteros, anexos, fincas registrales independientes, varios inmuebles o contratos separados hasta verificar el alcance del concepto de vivienda habitual, la unidad de adquisición y el tratamiento de la base imponible en la normativa y doctrina administrativa de Castilla y León. Las adquisiciones con compradores que no comparten todos el mismo requisito personal se bloquean conservadoramente: el motor exige el 100 % de participación elegible hasta revisar si la regla puede aplicarse por sujeto pasivo y porcentaje de adquisición.

También requieren revisión:
- usufructo, nuda propiedad, consolidación de dominio y adquisición de cuotas;
- compra por varios adquirentes con diferentes circunstancias personales;
- separación, divorcio y unidad familiar a efectos del IRPF;
- vivienda protegida exenta o no exenta;
- operaciones con valor de referencia ausente, impugnado o no coincidente con la participación;
- devengos anteriores a cambios normativos.

## 10. Pruebas iniciales

Se añade una suite de pruebas de salvaguardas que comprueba:
- escala general 8 % / 10 % y corte de 250.000 €;
- límites de renta general y de familia numerosa;
- requisitos de edad, primera vivienda y cotitularidad;
- discapacidad ≥65 % y acreditación;
- fecha de venta de vivienda anterior dentro de un año;
- VPO no exenta y primera vivienda;
- bloqueo del 0,01 % rural mientras no exista catálogo oficial validado;
- visibilidad condicional de campos y transmisión del formulario.

La suite no sustituye pruebas funcionales de extremo a extremo ni una revisión fiscal colegiada.

## 11. Pendientes para cerrar el protocolo al 100 %

1. Verificar todas las modificaciones normativas publicadas en BOCYL/BOE después de la última actualización consolidada de 14-05-2024 y fijar vigencia por fecha de devengo.
2. Obtener y auditar la relación oficial más reciente de municipios y entidades locales menores con beneficios fiscales, sus anexos y datos de población; automatizar extracción y cotejo con fuentes INE oficiales.
3. Resolver con fuentes oficiales el cálculo de distancia a capital provincial y el tratamiento de entidades locales menores y núcleos no constituidos como tales.
4. Revisar consultas vinculantes y criterios de la Dirección General de Tributos/Junta sobre adquisiciones pro indiviso, cotitularidad, familia numerosa, discapacidad, primera vivienda, venta de vivienda anterior y anejos.
5. Completar reglas históricas de devengos anteriores y cualquier cambio normativo por ejercicio.
6. Añadir pruebas de cálculo cuantitativo, límites exactos (250.000 €, 150.000 €, 31.500 €, 37.800 €, 36 años y un año de venta), compras parciales, errores y combinaciones.
7. Ejecutar validación de navegador, CodeQL, auditoría de seguridad y regresiones de todas las comunidades ya integradas.
8. Revisión del coordinador antes de fusionar en `main`.
9. Desplegar la Edge Function solo tras aprobación e integración; verificar versión activa y una simulación Premium real.

**Estado:** trabajo iniciado; no apto para producción ni desplegado. No se declarará completado hasta cerrar los pendientes anteriores.

## 12. Proyecto de reforma para 2027 — no vigente a 11-12-2026

El Proyecto de Ley PL/000003-01 presentado en las Cortes de Castilla y León contiene una reforma sustancial del artículo 25 y del artículo 28. A 11-12-2026, la versión más reciente es el texto propuesto por la Ponencia (PL/000003-11, BOCCL nº 68/12, 09-12-2026); aún está pendiente de debate y aprobación por el Pleno, previsto en el calendario para 15 y 16 de diciembre, así como promulgación y publicación en BOCYL. Debe mantenerse en una rama de reglas futuras y no aplicarse a devengos de 2026:

- Art. 25.3 propuesto: 3,75 % para vivienda habitual cuando el adquirente sea titular de familia numerosa; el adquirente o un miembro de su unidad familiar tenga discapacidad ≥65 %; todos los adquirentes sean menores de 36; se trate de vivienda protegida; o el adquirente sea víctima de violencia contra la mujer.
- Art. 25.4 propuesto: 0,01 % rural con independencia de la edad, remitiendo solo al requisito territorial y de valor del art. 7.2.c propuesto.
- Art. 7.2.c propuesto: municipio o entidad local menor con hasta 20.000 habitantes, o hasta 3.000 si dista menos de 30 km de la capital provincial, y valor total a efectos del impuesto ≤200.000 €. El art. 25.4 remite específicamente a esta letra c); no se deben importar a ese tipo rural los requisitos de edad, primera vivienda o nueva construcción de otras letras del art. 7.
- Art. 28.2 propuesto: mantiene los límites de renta 31.500 € y 37.800 € + 6.000 € por miembro adicional; mantiene primera vivienda para menores de 36 y VPO; para familia numerosa, discapacidad y víctima de violencia contra la mujer incorpora además que no exista derecho de plena propiedad ≥50 % sobre otra vivienda distinta de la que fuera residencia habitual, que debe venderse dentro del año siguiente.

La versión de Ponencia añade para familia numerosa, discapacidad y víctimas de violencia contra la mujer: si la persona era titular de una vivienda que constituía su residencia habitual, venta dentro de un año; además, no puede disponer de plena propiedad ≥50 % sobre otra vivienda distinta de esa habitual. La regla de primera vivienda se mantiene para adquirentes menores de 36 años y VPO; por tanto, el tipo rural 0,01 % es independiente de edad, pero si el adquirente es menor de 36 años puede seguir activándose la condición de primera vivienda del artículo 28.2.b. La aplicación futura exige revisar el texto final, enmiendas y disposición de entrada en vigor y el listado rural que se publique para 2027. No programar la fecha de vigencia por mera previsión parlamentaria.
