# Informe de tercera fase — revisión fiscal de la guía

**Fecha:** 10/12/2026  
**Archivo examinado:** `empresa-desde-cero.html`  
**Tipo:** contraste jurídico-fiscal de los resúmenes publicados con fuentes AEAT.  
**Estado:** hallazgos informativos; sin cambios de producción.

## 1. Resultado general

El bloque fiscal utiliza expresiones condicionales («cuando proceda», «salvo excepciones», «según régimen»), lo que evita afirmar que todos los modelos son obligatorios para todos los negocios. No se ha detectado en esta lectura una afirmación general manifiestamente falsa en los modelos enumerados. Sí se observan oportunidades para que el usuario entienda mejor cuándo nace la obligación y cuáles son las excepciones principales.

## 2. Hallazgos de mejora

### EMP-007 — El resumen del modelo 347 no indica el umbral general
- **Prioridad:** Baja.
- **Ubicación:** bloque «Retenciones y operaciones con terceros».
- **Evidencia:** se indica que el modelo 347 procede «cuando se superen los límites y no exista exclusión», sin mostrar el umbral.
- **Regla contrastada:** regla general de más de 3.005,06 € por cada tercero durante el año natural, con exclusiones subjetivas y objetivas; los obligados al SII están excluidos en los términos reglamentarios.
- **Impacto:** el usuario no puede identificar ni siquiera el umbral orientativo desde la propia guía.
- **Mejora propuesta:** incorporar el umbral de 3.005,06 € por tercero y una nota visible sobre exclusiones (por ejemplo, SII y otras exclusiones legales), sin convertirlo en regla universal.
- **Estado:** Confirmado como mejora informativa, no como error de cálculo.

### EMP-008 — El resumen de los modelos 130/131 no expone las excepciones principales
- **Prioridad:** Baja.
- **Ubicación:** bloque «IRPF de autónomos».
- **Evidencia:** el texto dice «modelo 130: pagos fraccionados en estimación directa, salvo excepciones», pero no identifica la excepción principal para actividades profesionales ni la regla específica agraria/forestal.
- **Regla contrastada:** en actividades profesionales no se exige pago fraccionado por esa actividad si en el año natural anterior al menos el 70 % de los ingresos estuvo sometido a retención o ingreso a cuenta; existe regla específica para actividades agrícolas, ganaderas y forestales, con exclusión de subvenciones e indemnizaciones del cálculo.
- **Actualización próxima:** la AEAT publica además una excepción que entra en vigor el 01/01/2027 para determinados contribuyentes en estimación directa, con cifra de negocios inferior a 85.000 € y devolución de la totalidad de pagos fraccionados del período anterior, sujeta a sus condiciones. La página deberá revisarse cuando entre en vigor y no anticipar su aplicación antes de esa fecha.
- **Impacto:** el lector puede interpretar que la excepción existe pero no conocer la principal condición que puede dejarle fuera del modelo.
- **Mejora propuesta:** resumir la regla del 70 % y advertir que las excepciones deben verificarse por actividad y ejercicio; incorporar la regla de 2027 con su fecha de efectos en la versión vigente desde enero de 2027.
- **Estado:** Confirmado como mejora informativa y control de actualización temporal.

### EMP-009 — El bloque del modelo 390 no identifica las exoneraciones más comunes
- **Prioridad:** Baja.
- **Ubicación:** bloque «IVA».
- **Evidencia:** el texto menciona el modelo 390 «salvo supuestos de exoneración» sin describirlos.
- **Regla contrastada:** la AEAT recoge, entre otros, determinados sujetos pasivos trimestrales que tributan solo en territorio común y realizan exclusivamente actividades en régimen simplificado y/o arrendamiento de inmuebles urbanos, así como quienes llevan los libros registro mediante SII; deben cumplir la información adicional que corresponda en la última autoliquidación, y existen condiciones y excepciones.
- **Impacto:** no permite al usuario reconocer los casos habituales de exoneración.
- **Mejora propuesta:** añadir dos ejemplos breves y remitir a la AEAT para confirmar la situación concreta.
- **Estado:** Confirmado como mejora informativa.

### EMP-010 — El resumen de IAE no muestra los principales supuestos de exención
- **Prioridad:** Baja.
- **Ubicación:** bloque «Alta y censos».
- **Evidencia:** indica que «muchas personas y entidades están exentas», pero no da los criterios generales.
- **Regla contrastada:** entre los supuestos generales se encuentran las personas físicas, el inicio de actividad durante los dos primeros períodos impositivos y las entidades cuyo importe neto de cifra de negocios sea inferior a 1.000.000 €, con los matices y reglas de cómputo aplicables.
- **Impacto:** el usuario no puede orientarse sobre si tendrá que presentar declaración específica de IAE/840.
- **Mejora propuesta:** resumir los supuestos más frecuentes y mantener la advertencia de comprobar grupos, cifra de negocios, actividad y obligaciones censales en AEAT.
- **Estado:** Confirmado como mejora informativa.

## 3. Fuentes oficiales consultadas

- AEAT, pagos fraccionados y excepciones de modelos 130/131, incluida la novedad con efectos 01/01/2027: https://sede.agenciatributaria.gob.es/Sede/irpf/retenciones-ingresos-cuenta-pagos-fraccionados/pagos-fraccionados.html
- AEAT, modelo 347: obligados y umbral general: https://sede.agenciatributaria.gob.es/Sede/todas-gestiones/impuestos-tasas/declaraciones-informativas/modelo-347-decla_____racion-anual-operaciones-personas_/obligados-presentar-modelo-347.html
- AEAT, modelo 347: exclusiones: https://sede.agenciatributaria.gob.es/Sede/todas-gestiones/impuestos-tasas/declaraciones-informativas/modelo-347-decla_____racion-anual-operaciones-personas_/excluidos-obligacion-presentar-modelo-347.html
- AEAT, modelo 390: sujetos obligados y exoneraciones: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/manual-iva-2026/capitulo-09-declaraciones-informativas-iva-379/declaracion-resumen-anual-modelo-390/obligados-presentar-declaracion.html
- AEAT, declaración del IAE y supuestos de exención: https://sede.agenciatributaria.gob.es/Sede/declaraciones-informativas-otros-impuestos-tasas/impuesto-sobre-actividades-economicas/tengo-que-presentar-declaracion-iae.html
- AEAT, modelo 036, pagos fraccionados de IRPF y excepción del 70 %: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/guia-practica-cumplimentacion-modelo-censal-036/capitulo-07-irpf-is-irnr/irpf-modelo-036/pagos-fraccionados-irpf-actividades-economicas-propias.html

## 4. Conclusión y tratamiento

Los cuatro hallazgos son mejoras de claridad y orientación, no defectos que invaliden por sí solos la guía. Se recomienda incorporarlos en una revisión editorial acotada después de terminar la matriz fiscal completa. La referencia de 2027 deberá publicarse con su fecha de entrada en vigor y revisarse de nuevo al comenzar ese ejercicio.

No se ha modificado la página ni ningún archivo compartido. No se ha realizado despliegue.
