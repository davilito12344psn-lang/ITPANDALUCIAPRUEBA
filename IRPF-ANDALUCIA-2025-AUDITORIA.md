# Auditoría autonómica IRPF 2025 — Andalucía

Estado: revisión normativa y funcional en curso. Las 17 deducciones están implementadas en la rama para el alcance Premium limitado, incluida la asistencia a personas con discapacidad. La suite CI ejecutó 85/85 pruebas correctas; sigue pendiente validar todos los casos en Renta WEB.

## Fuentes oficiales

- AEAT, Manual práctico de Renta 2025, Parte 2, sección «Comunidad Autónoma de Andalucía», páginas 37–60: https://www3.agenciatributaria.gob.es/static_files/Sede/Biblioteca/Manual/Practicos/IRPF/IRPF-2025-Deducciones-autonomicas/ManualRenta2025Parte2_es_es.pdf
- AEAT, Manual práctico de Renta 2025, Parte 1, mínimo personal y familiar autonómico y gravamen autonómico: https://sede.agenciatributaria.gob.es/static_files/Sede/Biblioteca/Manual/Practicos/IRPF/IRPF-2025/ManualRenta2025Parte1_es_es.pdf
- Ley 5/2021, de 20 de octubre, de Tributos Cedidos de la Comunidad Autónoma de Andalucía (arts. 2–23 bis, 22 ter, 22 quater y 23 bis, además de disposiciones adicionales/transitorias aplicables). Debe comprobarse su redacción consolidada vigente a 31-12-2025 antes de activar cada fórmula.

## A. Parámetros autonómicos verificados

### Escala autonómica 2025

Normativa: art. 23 Ley 5/2021. La escala oficial AEAT se reproduce así:

| Base liquidable hasta | Tipo marginal |
|---:|---:|
| 13.000 € | 9,50 % |
| 21.100 € | 12,00 % |
| 35.200 € | 15,00 % |
| 60.000 € | 18,50 % |
| En adelante | 22,50 % |

La tabla de Andalucía de la Calculadora Básica y de la Edge Function coincide con los límites y tipos publicados por AEAT.

### Mínimo personal y familiar autonómico 2025

Normativa: art. 23 bis Ley 5/2021. Para el contribuyente general:
- Mínimo del contribuyente: 5.790 €.
- Incremento por edad superior a 65 años: 1.200 €.
- Incremento adicional por edad superior a 75 años: 1.460 €.
- Mínimos por descendientes: 2.510 € (primero), 2.820 € (segundo), 4.170 € (tercero), 4.700 € (cuarto y siguientes), más 2.920 € por cada descendiente menor de tres años.
- Mínimo por ascendientes: 1.200 € por cada ascendiente mayor de 65 años o con discapacidad, más 1.460 € si es mayor de 75 años.
- Mínimos por discapacidad: 3.130 € para grado igual o superior al 33% e inferior al 65%; 9.390 € para grado igual o superior al 65%; incremento adicional de 3.130 € cuando proceda por ayuda de terceras personas, movilidad reducida o grado igual/superior al 65%.

La tabla actual del motor únicamente usa 5.790 € para el supuesto simple de edad 18–64 sin familiares ni discapacidad. No debe ampliarse a otras situaciones hasta implementar y probar todas las reglas de mínimos y prorrateos.

## B. Inventario de las 17 deducciones autonómicas

### 1. Vivienda habitual protegida y jóvenes
- Cuantía: 6% de cantidades satisfechas por adquisición o rehabilitación de vivienda habitual.
- Requisito alternativo: vivienda protegida o adquirente menor de 35 años a devengo.
- Límite de base: 9.040 €.
- Límite de bases imponibles general + ahorro: 25.000 € individual / 30.000 € conjunta.
- Requiere controlar habitualidad, inversión, financiación, reinversión, inversiones anteriores y supuestos de separación/divorcio. La casilla de importe es 0852; se mantienen pendientes los casos de inversión histórica, reinversión, financiación y separación/divorcio que el módulo no captura.

### 2. Alquiler de vivienda habitual
- Cuantía: 15% de cantidades satisfechas.
- Límite: 1.200 € con carácter general; 1.500 € si el contribuyente tiene discapacidad reconocida conforme al art. 3 de la Ley 5/2021 (incluidas las equiparaciones transitorias aplicables).
- Beneficiarios: menores de 35 años, mayores de 65 años o víctimas de violencia doméstica/terrorismo/personas afectadas en los términos de la ley.
- Límite de bases imponibles general + ahorro: 25.000 € individual / 30.000 € conjunta.
- Debe identificarse el NIF del arrendador; solo deduce quien sea titular del contrato y por las cantidades que satisfaga. En conjunta existe límite por declaración. Puede coexistir con la deducción por vivienda protegida si ambas viviendas cumplen habitualidad.

### 3. Nacimiento, adopción o acogimiento familiar
- Cuantía general: 200 € por hijo/menor.
- Cuantía incrementada: 400 € si se reside en municipio andaluz con problemas de despoblación (menos de 3.000 habitantes, según relación oficial anual).
- Parto/adopción/acogimiento múltiple: incremento adicional de 200 € por hijo/menor.
- Si dos contribuyentes tienen derecho, prorrateo por partes iguales. Para acogimiento se exige convivencia mínima de 90 días y no haber recibido determinadas ayudas autonómicas.
- Incompatible, respecto de los mismos hijos, con adopción internacional; e incompatible en todo caso con familia numerosa.

### 4. Adopción internacional
- Cuantía: 600 € por hijo adoptado e inscrito en el Registro Civil durante el ejercicio.
- Límite de bases imponibles general + ahorro: 80.000 € individual / 100.000 € conjunta.
- Prorrateo entre adoptantes con derecho, salvo que uno no pueda aplicar por superar límites, en cuyo caso el otro puede aplicar el total.
- Incompatible, respecto del mismo hijo, con nacimiento/adopción/acogimiento.

### 5. Padre o madre de familia monoparental y ascendientes mayores de 75 años
- Cuantía: 100 € por familia monoparental.
- Incremento: 100 € por cada ascendiente mayor de 75 años que conviva y genere derecho al mínimo por ascendientes.
- Límite de bases imponibles general + ahorro: 80.000 € individual / 100.000 € conjunta.
- Requiere verificar la definición autonómica de familia monoparental, convivencia, derecho a mínimos y prorrateos.

### 6. Familia numerosa
- Cuantía: 200 € categoría general / 400 € categoría especial.
- Requiere título oficial vigente a devengo y condición legal de familia numerosa.
- Límite de bases imponibles general + ahorro: 25.000 € individual / 30.000 € conjunta.
- Prorrateo entre contribuyentes con derecho en declaraciones individuales; puede corresponder el total a uno si el otro no cumple.
- Incompatible en todo caso con nacimiento/adopción/acogimiento.

### 7. Gastos educativos
- Cuantía: 15% de gastos de enseñanza escolar o extraescolar de idiomas y/o informática.
- Límite: 150 € anuales por descendiente.
- Solo por descendientes que generen derecho al mínimo por descendientes.
- Límite de bases imponibles general + ahorro: 80.000 € individual / 100.000 € conjunta.
- Deducción para quien soporte efectivamente el gasto; reglas de reparto si se pagan con dinero ganancial o por varios contribuyentes. Requiere factura/justificante y conservación documental.

### 8. Contribuyentes con discapacidad
- Cuantía: 150 € por contribuyente con discapacidad reconocida igual o superior al 33%, con equiparaciones legales aplicables.
- Límite de bases imponibles general + ahorro: 25.000 € individual / 30.000 € conjunta.
- En conjunta, revisar criterio AEAT: no acumular con asistencia a persona con discapacidad por el mismo hijo cuando proceda la incompatibilidad interpretativa señalada en el Manual 2025.

### 9. Cónyuge o pareja de hecho con discapacidad
- Cuantía: 100 € por cónyuge/pareja que no sea declarante individual y tenga discapacidad igual o superior al 65% (con equiparaciones transitorias).
- Pareja de hecho inscrita en registro autonómico o análogo.
- Límite de bases imponibles general + ahorro: 25.000 € individual / 30.000 € conjunta.
- Incompatible si la persona con discapacidad aplica la deducción autonómica por discapacidad propia.

### 10. Asistencia a personas con discapacidad
- Cuantía general: 100 € por persona con discapacidad que genere derecho al mínimo por discapacidad de ascendientes/descendientes.
- Límite de bases imponibles general + ahorro: 80.000 € individual / 100.000 € conjunta.
- Incremento por asistencia de terceros: 20% de la cuota fija de Seguridad Social a cargo del empleador en el Sistema Especial de Empleados de Hogar, máximo 500 € por contribuyente, cuando la persona con discapacidad necesite ayuda de terceras personas y genere derecho al mínimo de gastos de asistencia.
- Requiere titularidad del hogar y código de cuenta de cotización (CCC) correspondiente.
- Incompatible con ayuda doméstica si la misma persona empleada origina ambas deducciones.

### 11. Ayuda doméstica
- Cuantía: 20% de las cantidades satisfechas por el empleador a la Seguridad Social por cotización anual de empleado/a de hogar.
- Límite: 500 €.
- Supuestos: unidad familiar con hijos con derecho a mínimo por descendientes y ambos cónyuges/pareja inscrita perciben rendimientos del trabajo o actividades económicas; o titular/cónyuge/pareja con edad igual o superior a 75 años.
- Requiere titularidad del hogar, afiliación en Andalucía y CCC.
- Incompatible con asistencia a persona con discapacidad cuando el mismo empleado da derecho a ambas.

### 12. Inversión en acciones/participaciones de sociedades
- Cuantía general: 20% de inversión; límite 4.000 €.
- Cuantía incrementada: 50% y límite 12.000 € para sociedades creadas o participadas por universidades/centros de investigación; límite independiente del general.
- Participación conjunta con cónyuge/parientes hasta tercer grado no puede superar 40% del capital/derechos de voto en ningún día del año.
- Mantener la participación al menos tres años; no ejercer funciones ejecutivas/de dirección ni mantener relación laboral con la entidad.
- Escritura pública con identidad e importe de inversión; entidad con domicilio social y fiscal en Andalucía y actividad económica. Requisitos de empleo y mantenimiento varían según constitución o ampliación de capital.

### 13. Defensa jurídica laboral
- Deducción autonómica en cuota íntegra autonómica por el importe satisfecho en procedimientos judiciales de despido, extinción contractual o reclamación de cantidades; máximo 200 €.
- Además, el art. 19 LIRPF permite deducir del rendimiento neto del trabajo los gastos de defensa jurídica directamente derivados de litigios con quien paga los rendimientos, con máximo estatal de 300 €.
- La Junta de Andalucía confirma que ambos conceptos son compatibles, pero con límite conjunto del importe de los gastos jurídicos facturados. El formulario pide distribuir expresamente la factura entre el gasto estatal (máximo 300 €) y la deducción autonómica (máximo 200 €). El servidor valida que la suma de ambas partes no supere la factura; no inventa un orden de prioridad.
- Conservar justificantes y facturas.

### 14. Donativos con finalidad ecológica
- Cuantía: 10% de donaciones a entidades públicas andaluzas con fines de defensa/conservación medioambiental o entidades sin ánimo de lucro/mecenazgo con fin exclusivo de defensa ambiental e inscritas en los registros correspondientes.
- Límite: 150 €.
- Certificación de la entidad beneficiaria conforme a Ley 49/2002.

### 15. Ejercicio físico y práctica deportiva
- Cuantía: 15% de cuotas de pertenencia/adhesión a gimnasios, centros y clubes deportivos, federaciones y secciones deportivas elegibles.
- Beneficiarios del gasto: contribuyente, cónyuge/pareja inscrita o personas que generen mínimos por descendientes/ascendientes.
- Límite: 100 € por contribuyente.
- Solo deduce quien soporta efectivamente el gasto; documentar titularidad de cuenta, pagos gananciales y reparto entre contribuyentes.

### 16. Gastos veterinarios por animales de compañía o perros de asistencia
- Cuantía: 30% de gastos veterinarios elegibles (tratamientos obligatorios, vacunación, desparasitación y esterilización obligatoria, entre otros delimitados legalmente).
- Límite: 100 € por contribuyente.
- Periodo: año siguiente a adquisición; tres años siguientes a adopción; durante toda la tenencia para perro de asistencia.
- Límite de bases imponibles general + ahorro: 80.000 € individual / 100.000 € conjunta.
- Solo adquisiciones formalizadas desde 1-1-2025 (salvo perros de asistencia); gastos satisfechos desde 1-1-2025 y factura de profesional/centro autorizado.

### 17. Familias con enfermedad celíaca diagnosticada
- Cuantía: 100 € por cada integrante del núcleo familiar con diagnóstico de enfermedad celíaca.
- Núcleo: contribuyente, cónyuge/pareja inscrita y personas que generen derecho a mínimos por ascendientes o descendientes.
- Diagnóstico acreditado mediante informe médico oficial definitivo de profesionales del sistema público o aseguradora privada debidamente identificados.
- Si varios contribuyentes tienen derecho por la misma persona, reparto por partes iguales.

## C. Riesgos de implementación detectados

1. El motor Premium admite en Andalucía y Aragón 2025 descendientes y ascendientes bajo captura expresa de edad, discapacidad, necesidad de asistencia y derecho íntegro al mínimo, con las limitaciones de convivencia, renta y ausencia de prorrateo confirmadas por el usuario. En Andalucía se admiten descendientes con discapacidad y ascendientes; en Aragón también, pero solo en los supuestos autonómicos enumerados en el informe de Aragón.
2. El motor solicita datos específicos para las deducciones autonómicas capturadas (vivienda, alquiler, gastos, cotizaciones, inversiones, NIF/CCC, discapacidad y demás confirmaciones). No acredita por sí mismo los justificantes ni valida externamente los registros, centros, entidades, informes médicos o requisitos de convivencia.
3. Los límites de renta de las deducciones andaluzas se contrastan con la suma de las bases imponibles general y del ahorro ([0435] + [0460]). En el alcance de nómina única, sin ahorro ni otras rentas, la base imponible general corresponde a `net` (rendimiento neto reducido del trabajo antes de la reducción del artículo 20 LIRPF); `taxable` es la base liquidable general después de esa reducción.
4. Deben programarse incompatibilidades y prorrateos explícitos; no basta con sumar importes.
5. Algunas deducciones exigen validación documental y/o anexos informativos específicos del Modelo 100. La aplicación no debe afirmar que acredita documentalmente el derecho.
6. Las deducciones autonómicas minoran la cuota íntegra autonómica y nunca deben producir una cuota líquida autonómica negativa.

## D. Estado de implementación

- Escala autonómica andaluza: verificada contra AEAT 2025 y coincide con los parámetros existentes.
- Mínimo general de 5.790 € para contribuyente de 18–64 años: verificado contra AEAT 2025. En discapacidad propia, el motor añade el mínimo estatal y andaluz por grado y asistencia reconocida.
- Inventario y reglas de las 17 deducciones: documentados y con fórmula/captura en Premium bajo el alcance restringido descrito. La defensa jurídica se coordina con el gasto estatal del art. 19 LIRPF. Las casillas individuales se han contrastado con el anexo B.1 y los anexos B.11/B.14 aplicables; la agregación final y Renta WEB siguen pendientes.
- Fórmulas Premium implementadas para las diecisiete deducciones andaluzas, con restricciones individuales y confirmación de requisitos: vivienda habitual (6%, base máxima 9.040 €, renta ≤25.000 €, menor de 35 años o vivienda protegida); alquiler (15%, máximo 1.200 € general/1.500 € discapacidad, renta ≤25.000 €, acceso por edad <35, discapacidad o víctima legal); nacimiento/adopción/acogimiento (200 €, o 400 € en municipio <3.000 habitantes, +200 € por cada hijo en parto/adopción múltiple); adopción internacional (600 € por hijo); familia monoparental (100 € +100 € por ascendiente >75 años conviviente con derecho al mínimo); familia numerosa (200/400 €, renta ≤25.000 €); gastos educativos de idiomas/informática (15%, máximo 150 € por descendiente, renta ≤80.000 €); discapacidad propia (150 €, renta ≤25.000 €); cónyuge/pareja inscrita con discapacidad ≥65% (100 €, renta ≤25.000 €); asistencia a personas con discapacidad (100 € por ascendiente/descendiente con derecho al mínimo por discapacidad, renta ≤80.000 €, y, si genera mínimo por gastos de asistencia, 20% de cuota fija de Seguridad Social con límite 500 €); ayuda doméstica (20% de cuota fija, máximo 500 €); inversión en acciones/participaciones (20% hasta 4.000 € y 50% hasta 12.000 € en sociedades creadas/participadas por universidades o centros de investigación); defensa jurídica laboral (máximo autonómico 200 €, coordinado con el gasto estatal hasta 300 € sin superar factura); donativos ecológicos (10%, máximo 150 €); ejercicio físico/deporte (15%, máximo 100 €); gastos veterinarios (30%, máximo 100 €, renta ≤80.000 €); y enfermedad celíaca diagnosticada (100 € por persona del núcleo familiar admitido, con CNP/número de colegiado).
- Mínimos familiares: Premium admite hasta diez descendientes y diez ascendientes en Andalucía/Aragón 2025, con edad, discapacidad y necesidad de asistencia declaradas. Aplica los importes estatales y, en Andalucía, los mínimos autonómicos por descendientes/ascendientes y discapacidad; no admite prorrateo ni tributación conjunta y bloquea supuestos fuera de los límites capturados.
- Las diecisiete deducciones andaluzas están implementadas en Premium. La deducción por asistencia requiere confirmación expresa del derecho: 100 € por cada ascendiente/descendiente con derecho al mínimo por discapacidad y, cuando corresponda, el incremento del 20% de la cuota fija de Seguridad Social con límite de 500 €. No se genera el total autonómico 0564: se entregan las casillas individuales mapeadas y queda pendiente validar su agregación con Renta WEB.
- La batería persistente de regresión incluye pruebas específicas de celiaquía, asistencia a personas con discapacidad, límites de base imponible, monoparental, cuidado de dependientes y guardería en Aragón. La última ejecución CI completó 85/85 pruebas correctas y 0 fallos en Node 22. La validación integrada de la Edge Function y el cotejo completo de casillas contra Renta WEB siguen pendientes.
- Calculadora Básica: debe seguir anunciándose como estimación de nómina simple, sin deducciones autonómicas andaluzas ni circunstancias familiares/discapacidad completas. Premium admite deducciones andaluzas y aragonesas solo en los supuestos limitados descritos; no equivale a un Modelo 100 completo.
- Los límites de renta autonómicos se evalúan contra la base imponible general + ahorro (casillas [0435] + [0460]); en esta nómina única sin ahorro, se usa `net`, no `taxable`, que ya incorpora la reducción del artículo 20 LIRPF.



## E. Compatibilidad defensa jurídica estatal y autonómica

La consulta publicada por la Junta de Andalucía confirma que la deducción autonómica de hasta 200 € es compatible con el gasto deducible estatal del art. 19 LIRPF de hasta 300 €, con el límite conjunto del importe facturado. En el motor Premium se solicitan el total facturado y la asignación expresa a cada concepto (gasto estatal hasta 300 € y deducción autonómica hasta 200 €); se valida que la suma no supere el total de la factura, sin imponer un orden de prioridad. Esto evita duplicar el mismo importe de factura.

Fuentes: AEAT, gastos deducibles del art. 19 LIRPF: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c03-rendimientos-trabajo/rendimiento-neto-trabajo-integrar-base-imponible/fase-2-determinacion-rendimiento-neto/gastos-deducibles-articulo-19-ley-irpf.html; Junta de Andalucía, consulta sobre compatibilidad: https://www.juntadeandalucia.es/organismos/economiahaciendayfondoseuropeos/areas/tributos-juego/tributos/paginas/consultadeducciongastosdefensajuridica.html

## F. Mapeo oficial del Modelo 100 del ejercicio 2025

Contraste efectuado con el modelo D-100 aprobado por la Orden HAC/277/2026, de 25 de marzo (BOE-A-2026-7041), Anexo B.1 y anexos informativos:

| Deducción andaluza | Casilla Modelo 100 |
|---|---:|
| Nacimiento/adopción/acogimiento | 0850 |
| Vivienda habitual protegida/jóvenes | 0852 |
| Alquiler vivienda habitual | 0853 (importe calculado desde anexo B.11, casilla 1130) |
| Inversión en acciones/participaciones | 0854 (importe desde anexo B.11, casilla 1136) |
| Adopción internacional | 0855 |
| Contribuyente con discapacidad | 0856 |
| Familia monoparental | 0857 |
| Asistencia a personas con discapacidad | 0858; si hay ayuda de terceras personas, CCC 0859 e importe 0860 |
| Ayuda doméstica | CCC 0861 e importe 0862 |
| Defensa jurídica de la relación laboral | 0863 |
| Cónyuge/pareja con discapacidad | 0864 |
| Familia numerosa | 0816 |
| Gastos educativos | 0849 |
| Donativos ecológicos | 0851 |
| Ejercicio físico/deporte | 0921 (importe desde anexo B.14, casilla 2122) |
| Gastos veterinarios | 0995 |
| Enfermedad celíaca | identificación profesional 2244 e importe 1476; 0865 corresponde a «Otras deducciones» |
| Total autonómico declarado en el modelo | 0564 |

Datos auxiliares comprobados:
- Alquiler: anexo B.11, NIF/NIE del arrendador 1122/1125, indicador de NIF extranjero 1123/1126, cantidades 1124/1127, total 1128, cantidades con derecho 1129 e importe de deducción 1130.
- Deporte: el anexo B.14 incluye el importe total de cantidades con derecho a deducción en 2121 y el importe total de la deducción en 2122.
- Inversión societaria: anexo B.11, identificadores e importes 1131–1135 y deducción total 1136.
- Límites de renta: las referencias normativas del manual AEAT son las bases imponibles general y del ahorro, casillas 0435 y 0460, no el salario bruto. En este módulo salarial simple, la variable `taxable` es el rendimiento neto reducido que se integra en la base imponible general; no se debe confundir con la base liquidable general.

**Punto de integración pendiente para la casilla 0564:** el formulario oficial enumera en su suma 0816, 0849, 0858, 0860, 0862, 0865, 0921, 0995 y 1476, mientras que otras casillas autonómicas aparecen como líneas independientes en el mismo anexo (0850, 0852, 0853, 0854, 0855, 0856, 0857, 0851, 0863 y 0864). La casilla 1476 es el importe de la deducción por celiaquía; la casilla 0865 es «Otras deducciones», no la cuantía de celiaquía. Esta estructura existe también en modelos anteriores; por tanto, no debe calificarse como error sin comprobar si Renta WEB integra esas cantidades mediante 0865 u otro mecanismo automático. Queda pendiente validar el flujo en Renta WEB 2025 y, si procede, el esquema electrónico de presentación. El motor devuelve las casillas individuales conocidas, pero no genera un Modelo 100 ni rellena la casilla 0564.

Fuente primaria del formulario: https://www.boe.es/eli/es/o/2026/03/25/hac277
Fuente primaria de reglas: Manual práctico de Renta 2025, Parte 2, Andalucía: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-andalucia.html
Fuente de bases imponibles: Orden HAC/277/2026, Anexo I, sección H (casillas 0435 y 0460).

### Verificación específica de discapacidad propia

- Deducción autonómica: 150 € desde el 33% reconocido, con base imponible general + ahorro máxima de 25.000 € en individual; casilla 0856.
- Mínimo estatal por discapacidad del contribuyente: 3.000 € entre 33% y menos del 65%; 9.000 € desde el 65%; incremento de 3.000 € por gastos de asistencia si hay ayuda de terceras personas, movilidad reducida o grado igual/superior al 65%.
- Mínimo autonómico andaluz: 3.130 € entre 33% y menos del 65%; 9.390 € desde el 65%; incremento de 3.130 € por asistencia/movilidad o grado igual/superior al 65%.
- En el motor Premium, el grado 65% o superior activa automáticamente el incremento por asistencia; para 33–64% se exige confirmación separada de ayuda/movilidad. Se bloquea el supuesto fuera de Andalucía. Los mínimos por descendientes simples se calculan en su módulo específico; no se aplican mínimos por ascendientes ni discapacidad de descendientes.
- No se automatizan equivalencias especiales por incapacidades judiciales declaradas antes de 1-1-2022 ni otros supuestos de acreditación no cubiertos por el selector.

Fuentes AEAT 2025:
- Mínimos personales y familiares: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c14-adecuacion-impuesto-circunstancias-personales/minimo-autonomico-personal-familiar/cuadro-minimos-personales-familiares-estatal-autonomicos.html
- Deducción andaluza de 150 €: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-andalucia/contribuyentes-discapacidad.html

### Cónyuge o pareja de hecho con discapacidad

Se implementa la deducción autonómica de 100 € en la casilla 0864 solo si el cónyuge o pareja de hecho inscrita tiene discapacidad reconocida igual o superior al 65%, no presenta declaración individual y no ha aplicado la deducción por discapacidad como contribuyente. Se exige además que la suma de las bases imponibles general y del ahorro del contribuyente no supere 25.000 € en tributación individual. La casilla se limita a Andalucía 2025 y se suma al resto de deducciones autonómicas, con control de cuota disponible.

Fuente AEAT 2025: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-andalucia/contribuyentes-conyuges-parejas-hecho-discapacidad.html


### Inversión en acciones y participaciones

- Deducción general: 20% de la inversión elegible, límite anual 4.000 €.
- Inversión en sociedades creadas o participadas por universidades/centros de investigación: 50%, límite anual 12.000 €, independiente del límite general.
- Requisitos acumulativos: forma societaria admitida; domicilio social y fiscal en Andalucía; actividad económica real (no mera gestión patrimonial); participación conjunta con cónyuge y familiares hasta tercer grado no superior al 40%; mantenimiento mínimo de tres años; ausencia de funciones ejecutivas/de dirección o relación laboral; escritura pública; y requisitos de plantilla para constitución o ampliación.
- Casilla de deducción: 0854; anexo B.11, importe total 1136. El motor calcula el importe y devuelve esas referencias, pero no captura los datos identificativos de cada sociedad exigidos en el anexo.
- Los dos límites se calculan separadamente para evitar que el límite especial universitario se absorba dentro del general.

Fuente AEAT 2025: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-andalucia/inversion-adquisicion-acciones-participaciones-sociales.html

### Deducciones familiares implementadas en la rama

- **Nacimiento/adopción (0850):** 200 € por hijo nacido o adoptado en 2025; 400 € si el contribuyente reside en municipio andaluz con menos de 3.000 habitantes; incremento de 200 € por cada hijo de parto/adopción múltiple. Se permite indicar el 50% o el 100% que corresponda. En esta versión no se combina con adopción internacional y se bloquea si se aplica familia numerosa.
- **Adopción internacional (0855):** 600 € por hijo adoptado internacionalmente e inscrito en el Registro Civil en 2025, con base imponible general + ahorro hasta 80.000 € y porcentaje 50%/100% según derecho. Esta versión no combina simultáneamente nacimiento/adopción ordinaria y adopción internacional.
- **Familia monoparental (0857):** 100 € si a 31 de diciembre de 2025 se forma parte de una familia monoparental con al menos un descendiente menor de 18 años incluido en el cálculo de mínimos; base imponible general + ahorro hasta 80.000 €. No se aplica el incremento de 100 € por ascendientes mayores de 75 años porque los ascendientes están bloqueados.
- **Familia numerosa (0816):** 200 € categoría general o 400 € especial, con título oficial vigente a 31 de diciembre y base imponible general + ahorro hasta 25.000 €. Se captura el porcentaje 50%/100% que corresponda. Incompatible con nacimiento/adopción en Andalucía.
- **Gastos educativos (0849):** 15% de gastos elegibles de idiomas/informática, máximo 150 € por descendiente que genere mínimo; base imponible general + ahorro hasta 80.000 €. Se exige indicar el número de descendientes con gastos, que no puede superar los que generan mínimo.

Mínimos por descendientes soportados solo en Andalucía 2025:
- Estatal: 2.400 € primer descendiente, 2.700 € segundo, 4.000 € tercero, 4.500 € cuarto y siguientes; incremento de 2.800 € por cada descendiente menor de 3 años.
- Autonómico andaluz: 2.510 €, 2.820 €, 4.170 € y 4.700 € respectivamente; incremento de 2.920 € por cada descendiente menor de 3 años.
- Alcance restringido: edades 0–24 a 31 de diciembre, ordenadas de mayor a menor; convivencia/dependencia y límites de rentas/declaración confirmados; ausencia de discapacidad; derecho íntegro al mínimo, sin prorrateo con otro contribuyente. No se admiten ascendientes ni descendientes con discapacidad en esta versión.

### Celiaquía: captura y acreditación

La rama Premium calcula 100 € por cada persona diagnosticada incluida entre el contribuyente, cónyuge/pareja de hecho inscrita y descendientes que generan mínimo. El usuario debe indicar si incluye al cónyuge en el recuento y confirmar que todos los diagnósticos son definitivos, están acreditados por informe médico oficial y corresponden al mismo profesional identificable. Se exige el CNP/número de colegiado del profesional (casilla adicional 2244); el importe se devuelve en la casilla 1476. El recuento no puede superar el contribuyente + cónyuge expresamente incluido + descendientes con derecho al mínimo. No se admiten ascendientes ni diagnósticos de otros familiares en esta versión.

### Ayuda doméstica

Se implementa la deducción de 20% de la cuota fija de Seguridad Social por cuenta del empleador correspondiente a una persona empleada del hogar, con máximo anual de 500 €. Se exige vivienda habitual, titularidad del hogar familiar (o cónyuge/pareja inscrita con derecho), afiliación al Sistema Especial de Empleados de Hogar en Andalucía, importe efectivamente pagado y CCC de 11 dígitos. Debe cumplirse uno de estos supuestos: (a) el contribuyente y su cónyuge/pareja inscrita son padres de descendientes con derecho al mínimo y ambos perciben rendimientos del trabajo o actividades económicas; o (b) el cónyuge/pareja inscrita tiene 75 años o más. El motor actual, que limita la edad del contribuyente a 18–64 años, admite el primer supuesto cuando hay descendientes con derecho al mínimo y ambos trabajan, y el segundo cuando el cónyuge/pareja inscrita tiene 75 años o más. El CCC se devuelve en la casilla adicional 0861 y el importe en la casilla 0862. La deducción es incompatible con la asistencia a personas con discapacidad cuando sea el mismo empleado/a; el motor exige confirmar que se trata de empleados distintos si se aplican ambas.

Fuente AEAT 2025: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-andalucia/ayuda-domestica.html

### Corrección normativa: límite de alquiler para discapacidad

La revisión directa del Manual práctico de Renta 2025 confirma que el límite de la deducción por alquiler es de 1.200 € con carácter general y de 1.500 € cuando el contribuyente tiene la consideración legal de persona con discapacidad. La fórmula Premium se ha corregido para aplicar 1.500 € cuando existe discapacidad propia reconocida en el selector; en el supuesto sin discapacidad mantiene 1.200 €. La edad superior a 65 años y otras situaciones de discapacidad no capturadas siguen fuera del alcance del módulo limitado y se rechazan por sus validaciones generales.

Fuente: AEAT, «Por cantidades invertidas en el alquiler de la vivienda habitual», Manual Renta 2025: https://sede.agenciatributaria.gob.es/Sede/eu_es/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-andalucia/cantidades-invertidas-alquiler-vivienda-habitual.html

### Corrección adicional: elegibilidad y tope del alquiler

La implementación Premium se ha ajustado en dos puntos confirmados por el Manual AEAT 2025: (1) las personas con discapacidad reconocida pueden cumplir el requisito subjetivo de acceso a la deducción aunque tengan 35 años o más, sin necesidad de acreditar además la condición de víctima; (2) el límite máximo asciende a 1.500 € para estos contribuyentes, frente a 1.200 € general. Se mantienen los requisitos de vivienda habitual, titularidad del contrato, NIF del arrendador y base imponible general + ahorro ≤25.000 € en individual. El módulo continúa limitado a edades 18–64, por lo que no cubre la categoría legal de mayores de 65 años.

Fuente: AEAT, Manual práctico de Renta 2025, «Por cantidades invertidas en el alquiler de la vivienda habitual»: https://sede.agenciatributaria.gob.es/Sede/eu_es/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-andalucia/cantidades-invertidas-alquiler-vivienda-habitual.html

## Corrección de integración: asistencia a personas con discapacidad

La fórmula del backend ya contemplaba la deducción de 100 € por cada ascendiente/descendiente con derecho al mínimo por discapacidad y el 20% de la cuota fija de Seguridad Social por cuenta del empleador cuando la persona genera el mínimo por gastos de asistencia, con límite de 500 €. La revisión detectó que faltaban los controles de captura en la interfaz y el envío de arrays al backend. Se han añadido edades, grados de discapacidad y necesidad de asistencia para cada descendiente/ascendiente, confirmación de derecho íntegro sin prorrateo, cuota fija y CCC. También se ha corregido la condición para que el grado ≥65% cuente automáticamente como necesidad de asistencia a efectos del segundo componente. Se incorpora la confirmación de que, si se aplican ambas deducciones de personal de hogar, son empleados distintos.

Referencia oficial: AEAT, Modelo 100 2025, apartado 10.1.8, casillas 0858, 0859 y 0860: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-ayuda-presentacion/irpf-2025/10-cumplimentacion-irpf-deducciones-autonomicas/10_1-andalucia/10_1_8-asistencia-personas-discapacidad.html

Suite de regresión común: GitHub Actions completó 72/72 pruebas correctas y 0 fallos en Node 22.


### Ajuste de bases imponibles y deducción monoparental

Se corrige el uso de la magnitud de renta en los límites andaluces. El Manual AEAT exige sumar las bases imponibles general y del ahorro ([0435] + [0460]); en el alcance de nómina única de este motor, esa magnitud corresponde al rendimiento neto integrado en base imponible (`net`), no a la base liquidable general tras la reducción por rendimientos del trabajo. Se ajustan los límites de vivienda, alquiler, discapacidad, cónyuge con discapacidad, adopción internacional, monoparental, familia numerosa, educación, asistencia y veterinaria. Además, la deducción monoparental se incrementa ahora en 100 € por cada ascendiente mayor de 75 años que genere el mínimo por ascendientes y conviva con la familia; se mantiene la limitación del formulario a familia monoparental con descendiente menor de edad y derecho íntegro.

Fuentes AEAT: Manual Renta 2025, familia monoparental y límites de base imponible general + ahorro: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-andalucia/padre-madre-familia-monoparental-ascendientes-anos.html ; discapacidad/asistencia: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-andalucia/asistencia-personas-discapacidad.html


### Correspondencia documental de anexos B.11 y B.14 (Modelo 100 2025)

Se ha completado la captura de datos adicionales necesarios para que las deducciones andaluzas no devuelvan solo importes aislados:

- **Alquiler (0853):** identifica al arrendador en 1122 (y 1123 si la identificación es extranjera), separa total pagado (1124/1128) de la cantidad con derecho a deducción (1129) y traslada el importe calculado a 1130. El formulario limita esta captura a un arrendador.
- **Inversión en acciones/participaciones (0854):** permite hasta dos entidades y traslada NIF e inversión a 1131–1134, total invertido a 1135 y deducción generada a 1136. Se aplica el 20% hasta 4.000 € para inversión general y el 50% hasta 12.000 € para entidad creada o participada por universidad/centro de investigación, según la marca por entidad.
- **Ejercicio físico/deporte (0921):** permite hasta siete prestadores; traslada el indicador de contribuyente con derecho a 2104, NIF e importes a 2105–2118 y deducción calculada a 2122.
- **Celiaquía:** 1476 contiene la cuantía de la deducción (100 € por persona elegible) y 2244 el CNP/número de colegiado del profesional. El número de personas es un dato de cálculo y debe trasladarse mediante las casillas dinámicas A/B de Renta WEB; no se debe volcar en 1476. La casilla 0865 corresponde a «Otras deducciones» y no se utiliza para la deducción por celiaquía.

La correspondencia se ha cotejado con el Anexo B.1, B.11 y B.14 del Modelo D-100 2025 aprobado por Orden HAC/277/2026, BOE-A-2026-7041, páginas 45931 y 45941–45944: https://www.boe.es/boe/dias/2026/03/27/pdfs/BOE-A-2026-7041.pdf

La casilla total 0564 continúa sin generarse automáticamente: el formulario oficial suma solo determinadas casillas y la integración completa del resto de líneas autonómicas debe validarse contra Renta WEB antes de producir un Modelo 100 integral.


### Corrección normativa: ayuda doméstica y progenitores sin pareja

El supuesto general de la deducción por ayuda doméstica también comprende a la persona titular del hogar familiar que sea madre/padre de hijos con derecho al mínimo por descendientes y obtenga rendimientos del trabajo o actividades económicas, sin exigir cónyuge o pareja. La interfaz y el motor incorporan ahora una vía expresa para progenitores sin cónyuge/pareja inscrita; se mantiene la vía de pareja (ambos deben obtener rendimientos) y la vía por edad ≥75 años de cualquiera de los miembros inscritos. El motor sigue limitado a contribuyentes de 18–64 años, por lo que no cubre al titular de 75 años o más cuando no existe cónyuge/pareja mayor de 75.

Fuente AEAT, Manual Renta 2025, «Por ayuda doméstica»: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-andalucia/ayuda-domestica.html


### Datos auxiliares y control de duplicados en anexos

El resultado Premium muestra ahora el número total de personas celíacas del núcleo familiar como dato auxiliar para cumplimentar las casillas dinámicas A/B de Renta WEB, además del importe en la casilla 1476 y el identificador médico 2244. También informa del número de entidades de inversión andaluza y prestadores deportivos declarados. Para evitar filas duplicadas en los anexos, se exige un único registro por NIF: las inversiones de una misma entidad deben sumarse en una fila del Anexo B.11 y los pagos a un mismo prestador deben agregarse en una fila del Anexo B.14.
