# PROTOCOLO 1 — SUCESIONES Y DONACIONES (ISD) — ANDALUCÍA

**Proyecto:** ITPRF Andalucía  
**Versión:** 1.0 · **Fecha:** 10/12/2026  
**Ámbito exclusivo:** Impuesto sobre Sucesiones y Donaciones.

## 1. Mandato y límites
La responsabilidad comprende únicamente el módulo ISD y sus componentes directamente dependientes: `sucesiones-donaciones.html`, `sucesiones-donaciones.js`, la Edge Function `premium-isd-calculate`, sus pruebas y documentación específica. No se modificarán otros impuestos, páginas, motores, estilos globales, tablas o políticas compartidas, salvo dependencia imprescindible documentada y autorizada. Quedan fuera IRPF, IVA, ITP-AJD, Impuesto sobre Sociedades y Extranjería.

## 2. Objetivo
Construir un módulo jurídicamente fundamentado, fiscalmente correcto, trazable, seguro y reproducible. Una simulación nunca se presentará como autoliquidación oficial. Todo supuesto no implementado y validado deberá bloquearse o derivarse a revisión, sin producir una cuota aparentemente definitiva.

## 3. Marco normativo
La revisión tomará como referencia, en la redacción vigente en la fecha del devengo:
- Ley 29/1987, de 18 de diciembre, del ISD.
- Real Decreto 1629/1991, de 8 de noviembre, Reglamento del ISD.
- Ley 22/2009, de 18 de diciembre, financiación autonómica, competencias normativas y puntos de conexión.
- Ley 58/2003, General Tributaria, y normativa de desarrollo.
- Ley 5/2021, de 20 de octubre, de Tributos Cedidos de Andalucía, con sus modificaciones vigentes.
- Normativa, órdenes, modelos e instrucciones oficiales de ATRIAN y AEAT.
- Normativa civil aplicable a sucesión, donación, titularidad, usufructo, legítimas y comunidad hereditaria cuando afecte al hecho imponible o adquisición.

**Control temporal:** cada regla tendrá fecha inicial y, si procede, final. No se aplicará un porcentaje, límite, requisito o texto de otro ejercicio sin verificar su vigencia en la fecha concreta del devengo.

## 4. Competencia territorial
Antes de calcular se determinarán los puntos de conexión legales: residencia habitual del causante en sucesiones; residencia habitual del donatario y naturaleza/localización del bien en donaciones; inmuebles; no residentes; bienes en el extranjero y supuestos con más de una comunidad autónoma. No se presumirá competencia andaluza por acceder a una página de Andalucía. Si faltan datos o la competencia es dudosa, el cálculo se detendrá.

## 5. Alcance funcional

### 5.1 Sucesiones
Modelos 660 y 650 y, en su caso, 659; inventario y valoración; titularidad y porcentajes; ajuar doméstico; cargas, deudas y gastos deducibles; adiciones y acumulaciones; caudal relicto y masa hereditaria; legados y reparto individual; seguros de vida; usufructo y nuda propiedad; reducciones estatales y autonómicas; tarifa, coeficiente multiplicador, bonificaciones, deducciones, plazos, prórroga, presentación y pago.

### 5.2 Donaciones
Modelo 651; identificación de donante/donatario, parentesco y residencia; naturaleza y valoración del bien; cargas y deudas asumidas; documento público y requisitos formales; justificación del origen de fondos; acumulación de donaciones; reducciones, tarifa, coeficientes, bonificaciones, deducciones, plazos y documentación.

### 5.3 Supuestos especiales
Se bloquearán hasta desarrollo y validación específica: discapacidad; empresa familiar y participaciones; explotaciones agrarias; vivienda habitual; donaciones para adquisición de vivienda; pactos sucesorios; usufructos y desmembraciones; acumulaciones; seguros con tratamiento especial; no residentes; bienes en varias comunidades; patrimonio preexistente relevante y transmisiones complejas.

## 6. Reglas técnicas
- Separar datos, reglas jurídicas, tablas normativas y funciones de cálculo.
- Centralizar tablas legales versionadas por fecha y territorio.
- Usar precisión decimal y redondeo explícito en operaciones monetarias.
- Mantener trazabilidad de cada partida, fuente documental, regla, operación y resultado.
- Repetir validaciones en servidor; nunca confiar en el navegador.
- Verificar autenticación, permisos Premium y MFA sin debilitar controles.
- No exponer claves ni datos personales en logs o respuestas.
- Mantener CORS limitado y respuestas sin caché para datos fiscales.
- No desplegar ni sustituir producción sin revisión, pruebas y autorización expresa.

## 7. Auditoría y severidad
Clasificación: **Crítica** (cuota errónea grave, pérdida de beneficio, plazo, acceso o datos); **Alta** (supuesto habitual o liquidación materialmente incorrecta); **Media** (validación parcial o advertencia insuficiente); **Baja** (claridad, accesibilidad o mantenibilidad).

Cada hallazgo indicará archivo/función, comportamiento observado, norma o requisito, caso reproducible, impacto, severidad, corrección, prueba de regresión y estado (abierto/corregido/probado/pendiente de validación jurídica).

## 8. Pruebas obligatorias
Casos de frontera de tramos y límites; grupos I–IV; patrimonio preexistente; varios herederos y cuotas; gananciales y titularidad compartida; ajuar, cargas, deudas, gastos, legados y seguros; donaciones de dinero e inmuebles; documento público y origen de fondos; acumulaciones; devengos antes/después de cambios normativos; Andalucía, otras comunidades y no residentes; plazos y prórrogas; datos negativos, nulos, ausentes o manipulados; equivalencia navegador/servidor; autenticación, permisos, MFA, CORS y límites de petición. Contrastar con cálculos manuales y fuentes/herramientas oficiales.

## 9. Fuentes y evidencia
Prioridad: BOE y BOJA; ATRIAN y AEAT; consultas vinculantes y doctrina administrativa; jurisprudencia pertinente. Fuentes secundarias solo como apoyo. Cada regla llevará referencia, artículo, fecha de consulta, vigencia y supuesto de aplicación. Las dudas no se automatizarán.

## 10. Control de cambios
Trabajar solo en archivos autorizados del ISD; revisar diffs antes de cada commit; no reformatear archivos ajenos; no tocar políticas/tablas compartidas sin autorización; conservar referencia y registro de cambios; informar antes de intervenir en dependencias externas. No se desplegará ni fusionará a producción automáticamente.

## 11. Criterios de aceptación
Solo se declarará validado cuando competencia y normativa temporal estén verificadas; bases, cuotas, coeficientes y beneficios estén contrastados; servidor y navegador coincidan; supuestos no cubiertos se bloqueen; plazos/modelos estén actualizados; pruebas críticas y altas superadas; no existan regresiones ni cambios fuera de alcance; y se entregue informe final con evidencias, incidencias abiertas y límites conocidos.

**Estado:** protocolo de trabajo definido. La auditoría del código existente se documentará por separado. Ningún hallazgo se considerará corregido sin cambio verificable y prueba satisfactoria.
