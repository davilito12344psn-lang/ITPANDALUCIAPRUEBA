# Informe de primera inspección — Tu empresa desde 0

**Fecha de revisión:** 10/12/2026  
**Rama revisada:** `main`  
**Archivo principal:** `empresa-desde-cero.html`  
**SHA del archivo principal examinado:** `2aef4730e3dd7d2777993b01c72116348a8d5308`  
**Alcance:** inspección estática inicial. No equivale a una auditoría funcional ejecutada en navegador ni a una validación jurídica exhaustiva.

## 1. Inventario confirmado

- `empresa-desde-cero.html`: página, contenido, configurador y simulador.
- `app.js`: autenticación, navegación y funciones globales compartidas. Se inspeccionó como dependencia, sin proponer cambios.
- `styles.css`: estilos compartidos y reglas responsive. Se inspeccionó como dependencia, sin proponer cambios.
- `premium-document-upload.js`: integración compartida de documentos Premium. Se comprobó que el archivo existe y se inspeccionó su inicialización; queda fuera de cualquier modificación salvo autorización específica.

Comprobaciones estáticas:
- 33 atributos `id` detectados en el HTML y ningún ID duplicado.
- 13 referencias locales de archivos comprobadas; ninguna ruta local ausente en el árbol de la rama.
- `premium-document-upload.js` existe en el repositorio.
- No se ha ejecutado una prueba real de navegador, autenticación, almacenamiento ni funciones Supabase.

## 2. Hallazgos iniciales

### EMP-001 — El simulador permite introducir capital social inferior al mínimo legal de una SL
- **Prioridad:** Media.
- **Ubicación:** `empresa-desde-cero.html`, simulador, campo `co-capital` (aprox. línea 78) y función `update()` del script inline (aprox. línea 105).
- **Evidencia:** el campo permite `min="0"`; el cálculo acepta cero y cualquier cantidad no negativa. La interfaz explica que el mínimo legal puede ser 1 €, pero no impide ni advierte cuando se introduce 0 € o una cantidad inferior a 1 €.
- **Impacto:** puede mostrar como válido un escenario de constitución de SL con capital social no permitido.
- **Base oficial:** artículo 4 de la Ley de Sociedades de Capital, en la redacción introducida por la Ley 18/2022: el capital de una SL no puede ser inferior a 1 €.
- **Corrección propuesta:** cambiar el mínimo del campo a 1 € cuando la forma jurídica sea SL/SLU y añadir validación explícita en el cálculo, con mensaje accesible. No sumar el capital al gasto inicial.
- **Estado:** Abierto; no modificado en esta inspección.

### EMP-002 — La hoja de ruta internacional no distingue suficientemente operaciones con terceros países
- **Prioridad:** Media.
- **Ubicación:** `empresa-desde-cero.html`, configurador, bloque `Operaciones internacionales` (aprox. línea 115).
- **Evidencia:** una sola respuesta agrupa operaciones dentro y fuera de la UE. La lista se centra en ROI/349 y menciona reglas de localización, OSS y aduanas, pero no separa expresamente exportaciones, importaciones, representación aduanera ni obligaciones diferenciadas por bienes y servicios.
- **Impacto:** una persona que opere fuera de la UE puede interpretar una lista demasiado genérica como suficiente.
- **Corrección propuesta:** dividir la pregunta en operaciones intracomunitarias y operaciones con países/territorios terceros; añadir tareas condicionales para exportación/importación y exigir análisis por tipo de operación.
- **Estado:** Abierto; requiere contraste fiscal por escenarios.

### EMP-003 — El alta RETA se explica sin indicar el margen temporal de solicitud
- **Prioridad:** Baja.
- **Ubicación:** `empresa-desde-cero.html`, hoja de ruta y bloque de Seguridad Social (aprox. líneas 29 y 41).
- **Evidencia:** se indica que el alta debe tramitarse antes del inicio, pero no se ofrece el margen máximo de antelación ni se enlaza directamente al trámite específico de Importass en ese punto. Importass confirma que puede solicitarse con una antelación máxima de 60 días.
- **Impacto:** información correcta pero incompleta para planificar la fecha de alta.
- **Corrección propuesta:** incorporar que el alta se solicita antes de comenzar y puede tramitarse hasta 60 días antes, con enlace directo a Importass.
- **Estado:** Confirmado; corrección pendiente.

## 3. Aspectos comprobados sin error confirmado en esta primera lectura

- El texto señala correctamente que el modelo 037 fue suprimido y que el modelo 036 lo sustituyó como declaración censal, con efectos desde el 3 de febrero de 2025.
- La explicación general del capital mínimo de SL (1 €) y las reglas especiales por debajo de 3.000 € coincide en lo esencial con la Ley 18/2022.
- El simulador separa el capital social de los gastos iniciales y excluye notaría/registro/certificación de denominación cuando se selecciona autónomo.
- El configurador mantiene los modelos fiscales como potenciales y condicionados, no como obligaciones universales.
- El configurador genera la lista a partir de opciones cerradas del propio formulario; en la inspección estática, los textos incorporados al HTML generado proceden de constantes internas y no directamente de campos de texto libres.

## 4. Fuentes oficiales consultadas

- AEAT, Modelo 036 y supresión del modelo 037: https://sede.agenciatributaria.gob.es/Sede/eu_es/ayuda/calendario-contribuyente/calendario-contribuyente-2026/informacion-sobre-presentacion-modelos-no-periodicos/modelo-036.html
- BOE, Ley 18/2022: https://www.boe.es/buscar/act.php?id=BOE-A-2022-15818
- BOE, Ley de Sociedades de Capital: https://www.boe.es/buscar/act.php?id=BOE-A-2010-10544
- Administración General del Estado, creación de empresas: https://administracion.gob.es/tu-espacio-europeo/derechos-obligaciones/empresas/inicio-gestion-cierre/registro-cambio-cierre/crear
- Plataforma ONE/CIRCE: https://www.one.gob.es/es/tramites/creacion-de-empresas
- Seguridad Social/Importass, alta de trabajo autónomo y antelación máxima de 60 días: https://portal.seg-social.gob.es/wps/wcm/connect/importass/importass_contenidos/categorias/altas%2C%2Bbajas%2By%2Bmodificaciones/altas%2By%2Bafiliacion%2Bde%2Btrabajadores/alta_trabajo_autonomo


## 5. Matriz normativa preliminar contrastada

| Materia | Regla contrastada | Consecuencia para la página |
|---|---|---|
| Censo AEAT | El modelo 037 quedó suprimido con efectos de 03/02/2025; el 036 cubre las declaraciones censales. El alta se presenta antes del inicio. | El texto actual que menciona 036 y la supresión del 037 es correcto. Mantener fecha y fuente. |
| Alta RETA | Importass indica que el alta debe solicitarse antes del inicio y permite tramitarla con una antelación máxima de 60 días. | Añadir expresamente el margen de 60 días y el enlace directo. |
| IAE | Están exentas, entre otras, las personas físicas, quienes inician actividad durante los dos primeros períodos impositivos y las entidades con INCN inferior a 1.000.000 €, con las condiciones legales. Si se está exento por todas las actividades, el 036 sustituye al 840; si no, procede declaración específica 840. | El texto actual es correcto en términos generales, pero se recomienda explicar estos supuestos de forma resumida y enlazar al asistente AEAT. |
| Modelo 130 | En estimación directa, salvo excepciones; profesionales no presentan pago fraccionado por esa actividad si en el año anterior al menos el 70 % de ingresos estuvo sometido a retención. Existen reglas análogas para actividades agrícolas/ganaderas/forestales con matices. | El resumen actual es correcto pero debe evitar generalizar la excepción del 70 % a cualquier actividad. |
| Modelo 131 | Corresponde a personas físicas en estimación objetiva (módulos), si reúnen requisitos y no han renunciado o quedado excluidas. | Mantenerlo condicionado al régimen y a los límites vigentes. |
| Modelo 347 | Regla general: operaciones con cada tercero superiores a 3.005,06 € en el año, con exclusiones subjetivas y objetivas; los obligados al SII están excluidos en los términos reglamentarios. | La frase actual «cuando se superen los límites y no exista exclusión» es correcta, pero la guía completa deberá explicar umbral y excepciones. |

Fuentes oficiales adicionales:
- Importass, alta autónomo: https://portal.seg-social.gob.es/wps/wcm/connect/importass/importass_contenidos/categorias/altas%2C%2Bbajas%2By%2Bmodificaciones/altas%2By%2Bafiliacion%2Bde%2Btrabajadores/alta_trabajo_autonomo
- AEAT, exenciones y declaración IAE: https://sede.agenciatributaria.gob.es/Sede/censos-nif-domicilio-fiscal/tramites-censales-relacionados-empresarios-profesionales-retenedores/impuesto-sobre-actividades-economicas.html
- AEAT, pagos fraccionados 130/131: https://sede.agenciatributaria.gob.es/Sede/irpf/retenciones-ingresos-cuenta-pagos-fraccionados/pagos-fraccionados.html
- AEAT, obligados al modelo 347: https://sede.agenciatributaria.gob.es/Sede/todas-gestiones/impuestos-tasas/declaraciones-informativas/modelo-347-decla_____racion-anual-operaciones-personas_/obligados-presentar-modelo-347.html
- AEAT, exclusiones del modelo 347: https://sede.agenciatributaria.gob.es/Sede/todas-gestiones/impuestos-tasas/declaraciones-informativas/modelo-347-decla_____racion-anual-operaciones-personas_/excluidos-obligacion-presentar-modelo-347.html

## 6. Próxima secuencia

1. Contrastar RETA, IAE, alta censal, socios/administradores y trámites de constitución con fuentes oficiales específicas.
2. Construir matriz completa de modelos tributarios por tipo de empresario, régimen y operación.
3. Probar todas las combinaciones del configurador.
4. Probar el simulador con casos límite y verificar cada subtotal.
5. Ejecutar pruebas de navegador, accesibilidad y errores de consola. Los hashes CSP de los dos scripts inline ya se han verificado criptográficamente y coinciden con la política declarada.
6. Registrar correcciones en un cambio acotado y ejecutar regresiones antes de proponer su integración.

**Conclusión provisional:** la estructura funcional principal está localizada y las primeras comprobaciones estáticas no muestran rutas locales ausentes ni IDs duplicados. Hay tres mejoras/hallazgos documentados. No se ha modificado la página de producción ni se ha desplegado ningún cambio.
