# Informe de séptima fase — alcance de formas jurídicas e identificación del negocio

**Fecha:** 10/12/2026  
**Archivo examinado:** `empresa-desde-cero.html`  
**Tipo:** revisión de cobertura y claridad. Sin cambios en producción.

## 1. Hallazgos

### EMP-016 — No se diferencia expresamente denominación social, nombre comercial, marca y dominio
- **Prioridad:** Baja.
- **Ubicación:** documentación inicial y hoja de ruta de nombre/actividad.
- **Evidencia:** se pide preparar «nombre comercial» y, si se constituye una SL, varias opciones de «denominación social»; también se sugiere comprobar dominio y disponibilidad de marca. No se explica expresamente que son identificadores distintos ni que una certificación favorable del RMC no equivale a registrar una marca o asegurar un dominio.
- **Impacto:** puede llevar a pensar que obtener denominación social reserva también la marca o el dominio.
- **Base contrastada:** el Registro Mercantil Central explica que la denominación social y la marca/nombre comercial tienen ámbitos distintos, y que los dominios de internet son ámbitos distintos de la denominación social.
- **Mejora propuesta:** añadir una nota: «La denominación social identifica jurídicamente a la sociedad; la marca/nombre comercial identifica productos o servicios en el mercado; el dominio es una dirección web. Son trámites y protecciones diferentes».
- **Estado:** Confirmado como mejora informativa.

### EMP-017 — El configurador solo permite autónomo, SLU y SL, aunque la guía menciona otras fórmulas
- **Prioridad:** Baja.
- **Ubicación:** selector `wiz-form` y texto de hoja de ruta «otras fórmulas cuando encajen».
- **Evidencia:** el selector ofrece tres opciones. La introducción menciona otras fórmulas, pero no permite que el usuario indique cooperativa, comunidad de bienes, sociedad civil u otras estructuras.
- **Impacto:** el usuario que ya tenga socios o un proyecto con estructura especial puede obtener una lista que no corresponde a su forma jurídica.
- **Mejora propuesta:** añadir una opción «Otra forma jurídica / necesito comparar» que no genere trámites de SL automáticamente, sino una tarea de análisis previo y remisión a información especializada. No añadir una lista exhaustiva de trámites de otras formas sin una matriz legal separada.
- **Estado:** Confirmado como mejora de cobertura.

## 2. Fuente oficial

- Registro Mercantil Central, diferencia entre denominación social, marca/nombre comercial y dominio, y vigencia de la certificación: https://www.rmc.es/informacion/denominacionsocial.aspx

## 3. Conclusión

La página no afirma que la denominación social proteja la marca o el dominio, pero la explicación podría inducir a confusión por proximidad de conceptos. La limitación del configurador es una decisión de alcance, no un fallo de ejecución: debe indicarse de forma transparente y ofrecer una salida segura para casos no cubiertos.

No se ha modificado la página ni ningún módulo ajeno.
