# Auditoría autonómica IRPF 2025 — Canarias

Estado: inventario normativo de las 27 deducciones y una sección de justificación documental y revisión de parámetros territoriales. No se ha implementado todavía el motor completo de deducciones canarias. Básica y Premium incorporan la escala autonómica 2025 y el mínimo general de 5.606 €, pero no los mínimos familiares/discapacidad completos ni las 28 deducciones. La calculadora no equivale a Modelo 100 íntegro.

## 1. Fuentes oficiales

- AEAT, Manual práctico de Renta 2025, Parte 2, Canarias: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-canarias.html
- AEAT, escala autonómica 2025: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c15-calculo-impuesto-determinacion-cuotas-integras/gravamen-base-liquidable-general/gravamen-autonomico/comunidad-autonoma-canarias.html
- AEAT, mínimos autonómicos Canarias: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c14-adecuacion-impuesto-circunstancias-personales/minimo-autonomico-personal-familiar/comunidad-autonoma-canarias.html
- BOE, Ley 5/2024, de Presupuestos Generales de Canarias para 2025: https://www.boe.es/diario_boe/txt.php?id=BOE-A-2025-4913
- BOE, Ley 9/2025, de Presupuestos Generales de Canarias para 2026, que modifica la escala aplicable al ejercicio 2025: https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-7560
- BOE, Decreto Legislativo 1/2009, texto refundido de tributos cedidos de Canarias: https://www.boe.es/buscar/act.php?id=BOC-j-2009-90008
- BOE, Orden HAC/277/2026, Modelo 100 ejercicio 2025, Anexo B.3: https://www.boe.es/buscar/pdf/2026/BOE-A-2026-7041-consolidado.pdf

## 2. Parámetros autonómicos

### Escala autonómica 2025

La escala codificada en ambos motores coincide con la publicada por AEAT para el ejercicio 2025:

| Base liquidable hasta | Tipo marginal |
|---:|---:|
| 13.748 € | 9,00 % |
| 19.422 € | 11,50 % |
| 35.924 € | 14,00 % |
| 57.566 € | 18,50 % |
| 93.268 € | 23,50 % |
| 123.745 € | 25,00 % |
| En adelante | 26,00 % |

**Riesgo temporal relevante:** no se debe reutilizar la escala 2024 (umbrales 13.465 / 19.022 / 35.185 / 56.382 / 91.350 / 121.200 €). La escala 2025 codificada utiliza los nuevos umbrales de 13.748 / 19.422 / 35.924 / 57.566 / 93.268 / 123.745 €. La revisión oficial atribuye el cambio a la modificación del art. 18 bis por la Ley 9/2025. Los dos motores tienen los nuevos tramos.

### Mínimo personal y familiar autonómico

- Contribuyente: 5.606 € general; incremento de 1.162 € por edad superior a 65 años y adicional de 1.414 € si supera 75 años.
- Descendientes: 2.424 € primero; 2.727 € segundo; 4.040 € tercero; 4.545 € cuarto y siguientes; incremento de 2.828 € por descendiente menor de tres años.
- Ascendientes: 1.162 € por ascendiente mayor de 65 años o con discapacidad, más 1.414 € si supera 75 años.
- Discapacidad: 3.030 € por grado ≥33 % y 9.090 € por grado ≥65 %; incremento por asistencia conforme al art. 18 quater y al cuadro AEAT.

La tabla de mínimo personal general 5.606 € está incorporada en Básica y Premium. El motor restringido no implementa todavía los incrementos de edad, descendientes, ascendientes y discapacidad; debe bloquear los supuestos que dependan de ellos.

## 3. Inventario de 27 deducciones autonómicas y un requisito formal

1. **Donaciones con finalidad ecológica.** 10 % de donaciones dinerarias puras y simples a entidades públicas canarias con finalidad ambiental o entidades sin ánimo de lucro registradas con finalidad exclusiva de defensa del medio ambiente. Límite: 10 % de cuota íntegra autonómica o 150 € por contribuyente. En conjunta, límite personal por contribuyente y límite porcentual sobre cuota conjunta. Certificado con NIF, donante, entidad, fecha, destino e importe.
2. **Donaciones para rehabilitación/conservación del patrimonio histórico canario.** 20 % de cantidades donadas para bienes situados en Canarias e inscritos en el Registro de Bienes de Interés Cultural o Inventario de Bienes Muebles. Beneficiarios admitidos; límite 10 % de cuota autonómica o 150 € por contribuyente. Certificación documental e irrevocabilidad/aceptación.
3. **Donaciones/aportaciones culturales, deportivas, investigación o docencia.** 15 % para donaciones dinerarias a administraciones canarias, entidades públicas, empresas culturales/científicas elegibles, universidades/centros de investigación/enseñanzas artísticas y aportaciones a empresas tecnológicas surgidas de patentes/resultados universitarios. Bases máximas por tipo de beneficiario (50.000 € para entidades públicas/universidades y 3.000 € para empresas privadas culturales/científicas; otros supuestos hasta 50.000 €). Límite de deducción: 5 % de cuota autonómica. Incompatible, para la misma inversión, con la deducción por inversión en entidades nuevas. Certificados y, para entidades privadas, reconocimiento de interés público.
4. **Donaciones a entidades sin ánimo de lucro.** Deducción adicional a la estatal del art. 68.3 LIRPF: 20 % sobre primeros 150 € y 15 % sobre exceso; 17,5 % sobre exceso si se cumple la reiteración de donaciones a la misma entidad durante los dos ejercicios anteriores. Base máxima 10 % de base liquidable. Incompatible con las deducciones ecológica y cultural/deportiva/investigación respecto de las mismas cantidades y beneficiarios.
5. **Justificación documental de donativos (no es una deducción autónoma).** Es un requisito formal de las cuatro categorías anteriores: certificado de entidad receptora, NIF de donante/entidad, fecha, destino, importe o valoración, entrega documental y mención de donación irrevocable y aceptada; en ciertos proyectos, certificación adicional de la consejería competente.
6. **Restauración/rehabilitación/reparación de inmueble declarado BIC.** 10 % de cantidades satisfechas por el titular de inmueble canario inscrito/declarado BIC; obras autorizadas por órgano competente. Límite 10 % de cuota autonómica y límite conjunto del 15 % de cuota con las deducciones de vivienda habitual, rehabilitación energética y adecuación por discapacidad. Ayudas públicas exentas reducen la base.
7. **Estudios de educación superior.** 1.800 € por descendiente/adoptado que estudie fuera de la isla de residencia; 1.920 € si base liquidable inferior a 37.062 €. También 900 € si estudia en la misma isla pero traslada domicilio a vivienda alquilada/colegio mayor/residencia en municipio del centro o limítrofe distinto del domicilio habitual. Descendiente soltero, dependiente económicamente y menor de 25 años; curso completo o mínimo 30 créditos y rentas ≤8.000 € en el supuesto fuera de isla. Límite 40 % de cuota íntegra autonómica. Se aplica en el ejercicio de inicio del curso.
8. **Estudios no superiores.** 100 % de libros/material didáctico (incluido digital), transporte, uniforme y comedor escolar; máximo 133 € por primer descendiente/adoptado y 66 € por cada uno de los restantes. Descendientes escolarizados con derecho al mínimo; límites de renta, modalidad de declaración y condiciones del art. 7 del texto refundido deben validarse antes de programar.
9. **Traslado de residencia habitual a otra isla por trabajo/actividad económica.** 300 € en el año del traslado y el siguiente, con límite de cuota autonómica procedente de rendimientos del trabajo/actividad económica. El traslado debe estar motivado por empleo o actividad económica y permanecer en isla de destino el año del traslado y los tres siguientes; incumplimiento obliga a reintegrar con intereses.
10. **Inversión en acciones/participaciones de nuevas entidades.** 20 % de inversión en constitución/ampliación de SA/SL, máximo 4.000 €; 30 % y máximo 6.000 € para sociedades participadas por universidades/centros de investigación o sociedades laborales/cooperativas. Tres categorías de inversión con límites distintos e independientes. Exige requisitos de sede, actividad, empleo, participación y mantenimiento del texto refundido; incompatible con la deducción por donaciones culturales respecto de la misma inversión.
11. **Nacimiento/adopción de hijos.** 265 € primero/segundo, 530 € tercero, 796 € cuarto y 928 € quinto/sucesivos; incrementos adicionales por discapacidad ≥65 % del hijo nacido/adoptado que conviva ininterrumpidamente. Reglas de convivencia, orden de hijos, mínimos y prorrateo.
12. **Contribuyentes con discapacidad y mayores de 65 años.** 400 € por contribuyente con discapacidad ≥33 % y 160 € por contribuyente mayor de 65 años; compatibles entre sí. Base general + ahorro ≤46.455 € individual / 61.770 € conjunta.
13. **Acogimiento de menores.** 330 € por menor en acogimiento familiar de urgencia, temporal o permanente que conviva todo el ejercicio; prorrateo por días si convivencia inferior. No procede si se adopta durante el ejercicio; prorrateo entre contribuyentes con derecho.
14. **Familias monoparentales.** 133 € por contribuyente con descendientes a cargo y sin convivencia con otra persona distinta de ellos, salvo ascendientes con mínimo. Incluye hijos menores y mayores con discapacidad bajo requisitos de convivencia/rentas y determinados supuestos de dependencia económica en centros especializados.
15. **Gastos de custodia en guarderías.** 18 % de cantidades satisfechas por custodia de descendientes menores de tres años en guarderías autorizadas; máximo 530 € por descendiente. Requiere progenitor/tutor conviviente y factura. Condiciones de renta y reparto se deben verificar con el apartado completo.
16. **Familia numerosa.** 597 € categoría general o 796 € especial. Si cónyuge/descendiente incluido en mínimo tiene discapacidad ≥65 %, 1.326 € general o 1.459 € especial. Título vigente; convivencia con unidad familiar; prorrateo si más de un contribuyente tiene derecho. Parejas de hecho equiparadas en los términos del texto refundido.
17. **Inversión en vivienda habitual.** Porcentajes transitorios del 5 % si base general+ahorro <26.035 €, o 3,5 % si ≥26.035 y <46.455 €; 5,5 % y 4 % respectivamente para menores de 40 años. Base máxima 6.000 €. Requisitos estatales de deducción por inversión en vivienda vigentes a 1-1-2012; límite conjunto del 15 % de cuota autonómica con BIC, rehabilitación energética y adecuación por discapacidad. Minoración de ayudas exentas.
18. **Rehabilitación energética de vivienda habitual.** 12 % de cantidades pagadas por tarjeta/transferencia/cheque nominativo/ingreso, no efectivo. Base máxima 7.000 €; límite 10 % de cuota autonómica y conjunto 15 % con vivienda, BIC y adecuación por discapacidad. Propiedad del contribuyente, obras energéticas elegibles, certificados energéticos antes/después, facturas; excluye mobiliario/electrodomésticos y reduce ayudas exentas.
19. **Adecuación de vivienda habitual por discapacidad.** 14 % de obras estrictamente necesarias de accesibilidad/comunicación sensorial para contribuyente con discapacidad ≥65 % o familiar conviviente (cónyuge/ascendiente/descendiente) con discapacidad ≥65 % y renta anual ≤35.735 €; 18 % si la persona afectada tiene más de 65 años. Base máxima 15.000 € por contribuyente; certificado oficial. Límite conjunto 15 % de cuota con BIC, vivienda y rehabilitación energética.
20. **Alquiler de vivienda habitual.** 24 % de rentas, máximo 740 €; máximo 760 € si menor de 40 o ≥75 años. Requiere alquiler que supere 10 % de base imponible general+ahorro, límite de renta 46.455 € individual / 61.770 € conjunta y requisitos de vivienda habitual/contrato. Identificación del inmueble y condiciones adicionales del art. 15.
21. **Alquiler vinculado a dación en pago.** 25 % de rentas de vivienda habitual tras transmisión a entidad financiera acreedora por imposibilidad de pagar préstamo hipotecario, con contrato de arrendamiento con opción de compra; máximo 1.200 € por contribuyente. Requisitos de base, fianza y vivienda según art. 15 bis.
22. **Gastos de adecuación de inmueble destinado a alquiler como vivienda habitual.** 10 % de reparación/conservación y gastos necesarios para poner inmueble en alquiler, formalización de contratos, primas de seguro de daños/impagos y certificados energéticos; máximo 150 € por inmueble. Facturas y condiciones del art. 15 ter.
23. **Primas de seguro de crédito para impago de rentas (arrendador).** 75 % de primas por seguro de impago de rentas de vivienda situada en Canarias; máximo 150 € por contribuyente. Contrato ≥1 año y fianza depositada ante órgano competente autonómico dentro de plazo.
24. **Puesta de viviendas en mercado de alquiler habitual.** 1.000 € por inmueble en Canarias destinado a arrendamiento de vivienda LAU; máximo cinco inmuebles por contribuyente. Solo una vez por inmueble, en el primer ejercicio en que se arrienda; no cuentan garajes/trasteros ni viviendas en mera expectativa de alquiler.
25. **Contribuyentes desempleados.** 120 € si perciben prestación de desempleo y han estado en situación de desempleo más de seis meses del ejercicio. En conjunta puede aplicarla cada miembro que cumpla, aunque no resida habitualmente en Canarias.
26. **Gasto de enfermedad general.** 12 % de gastos/honorarios de profesionales médicos/sanitarios (no farmacéuticos) por prevención, diagnóstico/tratamiento, salud dental, embarazo/nacimiento, accidentes e invalidez, propios o de personas en mínimo familiar. Excluye estética salvo reparación por accidente/intervención y tratamientos de identidad sexual, seguros médicos y prestaciones reembolsables. Requiere límites de base, factura y medios de pago del art. 16 ter.
27. **Familiares dependientes con discapacidad.** 600 € por ascendiente/descendiente con discapacidad ≥65 % que genere mínimo por discapacidad. Adicionalmente 20 % de cuotas a Seguridad Social por empleado de hogar si el familiar necesita asistencia de terceros y genera mínimo de gastos de asistencia; máximo 500 € por contribuyente. Se pueden aplicar ambos apartados sobre la misma persona si cumple requisitos.
28. **Cuotas de Seguridad Social por empleados de hogar.** 20 % de cotizaciones satisfechas por trabajador incluido en Sistema Especial de Empleados de Hogar que preste servicios en vivienda habitual del empleador; máximo 500 € anual, con independencia del número de empleados. Requiere mínimo por descendientes con rendimientos del trabajo/actividad económica o edad ≥75 años, entre otras circunstancias legales; en conjunta, límite individual.

## 4. Reglas comunes y riesgos

- La suma de deducciones autonómicas no puede superar la cuota íntegra autonómica.
- Sobre un mismo bien, el mismo contribuyente no puede aplicar más de una deducción canaria del capítulo cuando la norma lo prohíbe expresamente.
- Las ayudas públicas exentas que financien gastos deducibles reducen la base de las deducciones de inversión/gasto.
- Las deducciones por donativos requieren certificados y reglas de incompatibilidad por beneficiario/cantidad.
- El alquiler habitual tiene umbral de esfuerzo: las rentas satisfechas deben superar el 10 % de la suma de bases imponibles general y del ahorro, minoradas por subvenciones de alquiler.
- La vivienda habitual de La Palma destruida por la erupción volcánica mantiene, en los supuestos legales, derechos de deducción ya generados.
- No se puede sumar mecánicamente porcentajes y límites: hay límites individuales, límites por cuota autonómica y límites conjuntos entre deducciones de vivienda.
- El motor actual no admite declaración conjunta, rendimientos de actividades económicas, descendientes, inmuebles ni gasto de salud; por tanto, la mayor parte de estas deducciones no puede calcularse con precisión sin ampliar entradas.

## 5. Casillas oficiales Modelo 100 2025 (Anexo B.3)

| Deducción | Casilla |
|---|---:|
| Donaciones ecológicas | 0916 |
| Donaciones patrimonio histórico canario | 0917 |
| Restauración/reparación de inmuebles BIC | 0918 |
| Estudios superiores | 0919 |
| Traslado de residencia a otra isla | 0920 |
| Nacimiento/adopción | 0922 |
| Discapacidad y mayores de 65 años | 0923 |
| Custodia en guarderías | 0924 |
| Familia numerosa | 0925 |
| Inversión en vivienda habitual | 0926 |
| Obras de adecuación vivienda por discapacidad | 0927 |
| Alquiler vivienda habitual | 0928 |
| Referencias catastrales alquiler | 0929 / 0930; 0931 / 0932 |
| Desempleados | 0933 |
| Donaciones culturales/deportivas/investigación/docencia | 0934 |
| Donaciones a entidades sin ánimo de lucro | 0935 |
| Estudios no superiores | 0936 |
| Acogimiento de menores | 0937 |
| Familias monoparentales | 0938 |
| Rehabilitación energética | 0939 |
| Gastos de enfermedad | 0940 (Anexo B.13, casilla 2103) |
| Familiares dependientes con discapacidad | 0941 |
| Alquiler por dación en pago | 0942 |
| Primas seguro crédito impago rentas | 0944 |
| Adecuación inmueble para alquiler | 2049 (Anexo B.14, casilla 2142) |
| Puesta de viviendas en alquiler | 2050 |
| Cuotas Seguridad Social empleado de hogar | 2051; NIF empleado 2052–2055 |
| Inversión en nuevas entidades | 2246 (Anexo B.11, casilla 1136) |
| Otras deducciones | 0945 |
| Total autonómico | 0564 |

La documentación formal de donativos no tiene una casilla de importe independiente: opera como requisito probatorio. El sumatorio oficial 0564 aparece en el Anexo B.3; debe respetarse la fórmula del formulario, sin crear una suma alternativa.

## 6. Estado de implementación

- Escala 2025: incorporada en Básica y Premium y coincide con AEAT.
- Mínimo personal general: 5.606 € incorporado en ambos motores.
- Mínimos familiares/discapacidad: no implementados íntegramente; no se deben calcular escenarios que los requieran como completos.
- Deducciones autonómicas: 0 de 27 implementadas en Básica y Premium.
- Suite de regresión: la ejecución CI actualizada completó 69/69 pruebas correctas y 0 fallos en Node 22.
- No se ha desplegado ningún cambio en producción ni se ha actualizado la función activa de Supabase. Todo el trabajo queda en la rama aislada.


### Corrección de recuento: 27 deducciones, no 28

El índice del Manual AEAT presenta 28 enlaces numerados, pero uno de ellos («Justificación documental de las anteriores deducciones autonómicas por donativos») es una sección de requisitos probatorios, no una deducción con cuantía propia. El inventario correcto es de 27 deducciones canarias más una sección formal de documentación. La casilla 0945 «Otras deducciones» del Modelo 100 es un campo residual del formulario y no convierte esa sección formal en una deducción. Se corrige el recuento del informe y del estado global.
