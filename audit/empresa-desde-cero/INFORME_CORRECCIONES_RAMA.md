# Informe de correcciones aisladas — Tu empresa desde 0

**Fecha:** 10/12/2026  
**Rama de trabajo:** `audit/empresa-desde-cero-fixes-v2`  
**Base:** `main`  
**Alcance:** exclusivamente `empresa-desde-cero.html` y un nuevo script específico `empresa-desde-cero-fixes.js`.  
**Producción:** sin cambios; no se ha desplegado.

## 1. Correcciones preparadas

### FIX-001 — Validación del capital social de SL/SLU
- El campo ahora permite céntimos y muestra mínimo dinámico de 1 € cuando se selecciona SL/SLU.
- Si se introduce menos de 1 € o se deja vacío el capital de una SL/SLU, se marca el campo como inválido, se explica el mínimo y los resultados muestran «Revisar datos».
- En modo autónomo, el mínimo vuelve a 0 y el capital no se suma al cálculo.

### FIX-002 — Importes negativos y precisión monetaria
- Los campos monetarios usan paso de 0,01 € para no rechazar céntimos.
- Los importes negativos generan un mensaje visible y accesible; no se presentan resultados como si el dato negativo fuese cero.
- Los importes vacíos siguen interpretándose como cero, comportamiento explícito de planificación del simulador.

### FIX-003 — Tarea repetida de apertura de centro de trabajo
- Se conserva la tarea en el grupo «Local o establecimiento».
- Si también existe el grupo de contratación, se elimina de ese segundo grupo la tarea semánticamente duplicada.
- La corrección solo actúa dentro del resultado del configurador de esta página.

### FIX-004 — Llamadas a la acción honestas
- El botón de valoración ahora informa de que el formulario está temporalmente desactivado.
- El botón Premium indica que la contratación es próximamente y el texto deja claro que el pago aún no está disponible.
- No se ha activado ni modificado el formulario compartido ni la pasarela Premium.

### FIX-006 — Operaciones internacionales diferenciadas
- Se añade un selector específico para clasificar operaciones UE y de terceros países, separando bienes y servicios.
- El configurador genera una lista distinta para bienes intracomunitarios, servicios intracomunitarios, importaciones, exportaciones, servicios con terceros países y operaciones mixtas/no definidas.
- La ruta se actualiza al cambiar el selector internacional después de generar la lista y desaparece si se cambia la respuesta a «No»; evita que quede visible una clasificación desactualizada.
- Se añade una séptima ruta y un aviso específico para Canarias, Ceuta y Melilla: diferencia territorio de aplicación del IVA, IGIC/IPSI y particularidades aduaneras.
- Se incorporan enlaces oficiales de AEAT para ROI/VIES, entregas intracomunitarias, localización de servicios, EORI y declaraciones aduaneras.
- La redacción utiliza «cuando proceda» y remite a comprobación de reglas de localización, requisitos y excepciones; no presenta ROI, 349 o inversión del sujeto pasivo como universales.

### FIX-005 — Alta RETA
- Se añade que el alta puede tramitarse con una antelación máxima de 60 días.
- Se sustituye el enlace genérico de Importass por el enlace directo al trámite de alta en trabajo autónomo.

### FIX-007 — Resumen fiscal más operativo
- Se incorpora el umbral general del modelo 347: más de 3.005,06 € por tercero y año, con referencia a exclusiones y SII.
- Se explican ejemplos habituales de exoneración del modelo 390 y la obligación de completar la información adicional en el último 303.
- Se añaden las excepciones del 70 % para actividades profesionales y agrícolas/ganaderas/forestales en pagos fraccionados.
- Se informa, con fecha de efectos 1/1/2027 y condiciones acumulativas, de la excepción nueva de pagos fraccionados en ciertos casos de estimación directa.
- Se resumen los supuestos generales de exención del IAE y la obligación del modelo 840 cuando corresponda.

### FIX-008 — Socios y administradores
- Se incorporan los umbrales orientativos del artículo 305.2.b LGSS: 50 % de participación, presunciones de un tercio, un cuarto con funciones de dirección/gerencia y participación familiar conviviente.
- Se conserva la advertencia de que el encuadramiento exige valorar funciones, habitualidad, remuneración y hechos concretos; los umbrales no se convierten en una clasificación automática.

### FIX-009 — Constitución y CIRCE
- Se explican los tres meses de vigencia de la certificación negativa para otorgar escritura y los seis meses de reserva de la denominación.
- Se aclara que CIRCE/DUE coordina los trámites integrados, pero no sustituye licencias municipales ni autorizaciones sectoriales.

### FIX-010 — Identidad del negocio
- Se separan expresamente denominación social, marca/nombre comercial y dominio web.
- Se incorporan enlaces al Registro Mercantil Central y a la OEPM.

### FIX-011 — Límite del configurador
- Se advierte que el configurador solo genera rutas para autónomo, SLU y SL.
- Se indica que cooperativas, sociedades civiles, comunidades de bienes y otras fórmulas requieren análisis específico; no se ofrece una lista SL por defecto como si fuera aplicable.

### FIX-012 — Campos no aplicables en el simulador
- El capital social queda deshabilitado cuando se selecciona autónomo/persona física.
- La validación omite los campos deshabilitados y limpia cualquier error anterior al cambiar de forma jurídica.
- Evita que un valor residual en un campo que ya no interviene bloquee el cálculo de otra forma jurídica.

### FIX-013 — Plazo de comunicación de apertura del centro de trabajo
- Se incorpora en la hoja de ruta el plazo general: comunicación previa o dentro de los 30 días siguientes a la apertura/reanudación.
- Se actualizan las tareas generadas para local y contratación; se mantiene la eliminación de la duplicidad cuando ambos bloques aparecen.
- Se aclara que, al contratar por primera vez, la inscripción empresarial y obtención del CCC se solicitan antes del inicio de actividad; las altas de cada trabajador deben ser previas al comienzo de sus servicios.
- Se añaden enlaces a Seguridad Social para inscripción empresarial y al BOE para la comunicación de apertura.
- Se advierte que las obras de construcción y ciertos supuestos tienen reglas específicas.

### FIX-014 — Precisión de excepciones fiscales (modelos 130, 347 y 390)
- Modelo 130: se aclara que, al iniciar actividad, el umbral del 70 % de ingresos sometidos a retención se calcula sobre el período al que corresponde el pago fraccionado, no sobre un año anterior inexistente.
- Modelo 347: se explicitan las exclusiones aplicables a determinados contribuyentes en estimación objetiva combinada con regímenes especiales de IVA, la excepción para operaciones facturadas y la obligación de incluir las compras del régimen simplificado que deban anotarse en el libro de facturas recibidas.
- Modelo 390: se precisa que la exoneración trimestral puede mantenerse con otras actividades sin obligación de autoliquidación periódica y que no opera si no existe obligación de presentar el último 303.
- Fuentes oficiales: AEAT, pagos fraccionados (modelo 130), modelo 347 y exoneración del modelo 390.

### FIX-018 — Cookies en comercio electrónico

### FIX-021 — Contraste de rótulos y foco

### FIX-022 — Indicadores de foco de componentes locales
- Se añade un indicador de foco de alto contraste para botones, enlaces, campos y selectores del configurador y simulador, además de enlaces de fuentes.
- En el hero oscuro se utiliza un contorno blanco para conservar contraste suficiente.
- La corrección se limita a esta página y no modifica la hoja de estilos compartida.
- Pendiente de verificación visual y navegación completa con teclado en navegador real.
- Se detectó el color dorado claro `#d9bd88` en los rótulos de tarjetas blancas (contraste calculado 1,81:1), y el contorno dorado `#c99d5d` del enlace de salto (2,48:1).
- Los rótulos de tarjetas pasan a `#80612b` (5,73:1 sobre blanco); el dorado claro se conserva únicamente en el hero oscuro (8,08:1).
- El foco del enlace de salto pasa a `#173f50` (11,27:1 sobre blanco).
- Cálculos WCAG sobre valores CSS declarados; se requiere comprobación visual en navegador y en los estados/temas reales.

### FIX-020 — Accesibilidad en servicios de comercio electrónico
- Se incorpora a la ruta online la comprobación de aplicabilidad de los requisitos de accesibilidad de la Ley 11/2023 y de la posible exención para microempresas prestadoras de servicios.
- La tarea evita una afirmación general: el ámbito depende del tipo de servicio y de la condición de la empresa; no se presume que toda tienda online esté incluida ni exenta.
- Se añaden enlaces al BOE y a la guía del Real Patronato sobre Discapacidad para microempresas.

### FIX-019 — Navegación por teclado y semántica
- Se configura la impresión para mostrar únicamente la hoja de ruta generada, ocultando navegación, formularios de selección y resto de bloques no necesarios.
- Se incorpora un enlace «Saltar al contenido principal», situado antes de la navegación y visible al recibir foco.
- El elemento principal recibe un identificador y `tabindex="-1"` para que el enlace de salto pueda dirigir el foco al contenido.
- La navegación obtiene `aria-label="Navegación principal"` y un identificador; el botón de menú declara `aria-controls` y estado inicial `aria-expanded="false"`, que el script compartido actualiza al abrir/cerrar.
- El enlace de la página actual declara `aria-current="page"`.
- No se modifica `app.js` ni `styles.css`; la corrección es local a la página. La comprobación manual con teclado/lector de pantalla sigue pendiente.
- Se añade una tarea para cookies no técnicas: consentimiento previo e informado, opción de aceptar y rechazar con igual visibilidad y mecanismo sencillo para retirar la elección.
- Se añade enlace a la guía de cookies de la AEPD.
- La auditoría de esta página no valida el banner global real ni el comportamiento de scripts compartidos; esa comprobación queda expresamente pendiente.

### FIX-017 — Derecho de desistimiento en ventas a distancia
- Se añade una tarea específica para comercio electrónico que exige informar antes de contratar sobre el derecho de desistimiento, generalmente de 14 días naturales, sus excepciones y el procedimiento para ejercerlo.
- Se añade una advertencia en la sección de protección de consumidores y enlaces al texto consolidado del RDL 1/2007 y al Centro Europeo del Consumidor.
- La regla se formula con carácter general y remite a las excepciones legales; no se presenta como aplicable a todos los bienes y servicios.

### FIX-016 — Plazo de comunicación de contratos
- Se concreta que el contenido de los contratos y sus prórrogas debe comunicarse al servicio público de empleo dentro de los diez días hábiles siguientes a su concertación.
- Se recuerda la entrega de la copia básica a la representación legal cuando proceda.
- Se añaden referencias al Real Decreto 1424/2002 y a la información del SEPE.

### FIX-015 — Minimización de solicitudes a terceros
- Se sustituye la fotografía remota de Unsplash del hero por un fondo CSS degradado.
- La página ya no necesita solicitar esa imagen a un dominio externo para representar su cabecera.
- La revisión estática de los recursos específicos de la página no encuentra llamadas propias a `fetch`, XHR, `sendBeacon`, almacenamiento web, cookies ni ejecución dinámica de código. La página sigue cargando `app.js` y `styles.css` compartidos; no se modifican y sus dependencias se mantienen fuera del alcance de este parche.


### FIX-023 — Precisión adicional IAE, modelo 347 y capital SL inferior a 3.000 €
- IAE: se distingue la exención de personas físicas, la exención de inicio durante los dos primeros períodos impositivos (sin considerar inicio una actividad previamente desarrollada bajo otra titularidad) y la exención por INCN inferior a 1.000.000 € para los sujetos pasivos y entidades legalmente contemplados.
- Se aclara que, si la exención alcanza a todas las actividades, el modelo 036 sustituye la declaración específica IAE y no se presenta el 840; si alguna actividad no está exenta, se presenta el 840 —o el modelo local aprobado en gestión delegada— además del 036. Se añade el plazo general de un mes para el alta y se advierte de supuestos de cuota cero y plazos propios para variaciones/bajas.
- Modelo 347: se añade el plazo general de presentación durante febrero del año siguiente y se precisa que el umbral de 3.005,06 € incorpora IVA y, cuando proceda, recargos de equivalencia y compensaciones.
- SL con capital inferior a 3.000 €: se concreta que la reserva legal debe recibir al menos el 20 % del beneficio hasta que capital más reserva alcance 3.000 €; en liquidación con patrimonio insuficiente, los socios responden solidariamente de la diferencia entre 3.000 € y el capital suscrito.
- Fuentes: AEAT, exenciones IAE y obligación 840: https://sede.agenciatributaria.gob.es/Sede/declaraciones-informativas-otros-impuestos-tasas/impuesto-sobre-actividades-economicas/tengo-que-presentar-declaracion-iae.html ; AEAT, plazo 347: https://sede.agenciatributaria.gob.es/Sede/todas-gestiones/impuestos-tasas/declaraciones-informativas/modelo-347-decla_____racion-anual-operaciones-personas_/plazo-presentacion-modelo-347.html ; BOE, art. 4 LSC: https://www.boe.es/eli/es/rdlg/2010/07/02/1/con.
- Verificación de texto y enlaces realizada en la rama; pendiente de revisión humana y pruebas de navegador real.

## 2. Pruebas ejecutadas

| Prueba | Resultado |
|---|---|
| 432 combinaciones del configurador | 432 ejecutadas; 0 excepciones. |
| Capital SL vacío | Marcado inválido; solicita introducir capital social mínimo de 1 €; resultados bloqueados. |
| Capital SL de 0,50 € | Marcado inválido; mensaje «no puede ser inferior a 1 €»; resultados bloqueados como «Revisar datos». |
| Capital SL de 1 € | Validación de capital superada. |
| Cambio de SL a autónomo | El mínimo del campo capital vuelve a 0. |
| Restablecer ejemplo después de un error | Se limpia el aviso y se recalcula la validación con los valores restaurados. |
| Cambio a autónomo con capital previamente inválido | Prueba controlada con DOM simulado: capital deshabilitado, sin error residual; al volver a SL se reactiva, exige mínimo 1 € y acepta 1 €. Prueba en navegador real pendiente. |
| Importe negativo | Marcado inválido; mensaje visible; resultados bloqueados. |
| Duplicidad con local + contratación | Se conserva la tarea del local y se elimina la duplicada de contratación. |
| Siete variantes de operaciones internacionales | Las siete rutas se ejecutan en un DOM simulado: cada opción genera su grupo, título y 3–4 tareas/checkboxes; el bloque se actualiza al cambiar de ruta y se retira al seleccionar «No». La ejecución en navegador real queda pendiente. |
| Cambio de tipo internacional tras generar la lista | El manejador actualiza la lista existente; al cambiar la respuesta principal a «No», retira el bloque internacional. Validación estática de manejadores y lógica; navegador real pendiente. |
| IDs HTML | 38 IDs; cero duplicados. |
| Estructura HTML | 73 etiquetas `<li>` de apertura y 73 de cierre; sin desbalance. 41 enlaces externos verificados en el marcado. |
| CSP | El primer script inline y su hash se conservan; el segundo script inline modificado en la rama tiene su hash SHA-256 recalculado y sincronizado. Ambos hashes se verifican contra el contenido exacto; el script externo está permitido por `script-src 'self'`. |
| Referencia al nuevo script | Una referencia exacta; archivo presente en la rama. |

Las pruebas del script se han realizado con un DOM simulado/controlado y ejecución de la lógica JavaScript. No equivalen a una prueba en navegador real.

## 3. Fuentes oficiales usadas para la matriz internacional y las aclaraciones fiscales/societarias

- AEAT, ROI/VIES y NIF-IVA: https://sede.agenciatributaria.gob.es/Sede/iva/iva-operaciones-comercio-exterior/identificacion-realizar-operaciones-otros-empresarios-ue.html
- AEAT, adquisiciones y entregas intracomunitarias: https://sede.agenciatributaria.gob.es/Sede/iva/iva-operaciones-comercio-exterior/adquisiciones-entregas-intracomunitarias.html
- AEAT, reglas de localización de servicios: https://sede.agenciatributaria.gob.es/Sede/iva/iva-operaciones-comercio-exterior/prestaciones-servicios.html
- AEAT, importaciones y exportaciones: https://sede.agenciatributaria.gob.es/Sede/iva/iva-operaciones-comercio-exterior/importaciones-exportaciones.html
- AEAT, EORI: https://sede.agenciatributaria.gob.es/Sede/EORI.html
- AEAT, operaciones con Canarias, Ceuta y Melilla: https://sede.agenciatributaria.gob.es/Sede/aduanas/islas-canarias-ciudades-ceuta-melilla/ceuta-melilla.html
- AEAT, territorio de aplicación del IVA: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/manual-iva-2024/capitulo-02-introduccion/territorio-que-se-aplica-impuesto.html
- AEAT, Ceuta y Melilla: https://sede.agenciatributaria.gob.es/Sede/aduanas/islas-canarias-ciudades-ceuta-melilla/ceuta-melilla.html
- AEAT, declaraciones aduaneras: https://sede.agenciatributaria.gob.es/Sede/aduanas/entrada-salida-mercancias/declaracion-aduana.html
- BOE, Ley 11/2023, requisitos de accesibilidad de determinados productos y servicios (título I en vigor desde 28-06-2025; exención para microempresas prestadoras de servicios): https://www.boe.es/buscar/act.php?id=BOE-A-2023-11022
- Real Patronato sobre Discapacidad, Guía de accesibilidad para microempresas: https://www.rpdiscapacidad.gob.es/estudios-publicaciones/2024_GuiaAccesibilidadMicroempresas.pdf
- W3C, WCAG 2.2: https://www.w3.org/TR/WCAG22/
- W3C WAI, etiquetado de controles y relaciones accesibles: https://www.w3.org/WAI/tutorials/forms/labels/
- AEPD, Guía sobre el uso de cookies: https://www.aepd.es/guias/guia-cookies.pdf
- BOE, Real Decreto Legislativo 1/2007, artículos 102 a 105, derecho de desistimiento y excepciones: https://www.boe.es/buscar/act.php?id=BOE-A-2007-20555
- Centro Europeo del Consumidor en España, devoluciones y desistimiento en compras online: https://portal-cec.consumo.gob.es/es/informacion-general/compras-online/devoluciones
- BOE, Real Decreto 1424/2002, artículo 1: comunicación de contratos en diez días hábiles: https://www.boe.es/buscar/act.php?id=BOE-A-2003-3398
- SEPE, características y obligaciones del contrato de trabajo: https://www.sepe.es/HomeSepe/es/empresas/Contratos-de-trabajo/caracteristicas-contrato.html
- Seguridad Social, inscripción empresarial antes del inicio de actividad cuando se contrata por primera vez y altas previas de trabajadores: https://www.seg-social.es/wps/portal/wss/internet/Empresarios/Inscripcion/1227/1230?changeLanguage=es
- BOE, Orden TIN/1071/2010, comunicación de apertura o reanudación de centros de trabajo: https://boe.es/diario_boe/txt.php?id=BOE-A-2010-6871&lang=es
- AEAT, modelo 347: umbral y obligados: https://sede.agenciatributaria.gob.es/Sede/todas-gestiones/impuestos-tasas/declaraciones-informativas/modelo-347-decla_____racion-anual-operaciones-personas_/obligados-presentar-modelo-347.html
- AEAT, modelo 347: exclusiones: https://sede.agenciatributaria.gob.es/Sede/todas-gestiones/impuestos-tasas/declaraciones-informativas/modelo-347-decla_____racion-anual-operaciones-personas_/excluidos-obligacion-presentar-modelo-347.html
- AEAT, exoneración del modelo 390: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/manual-iva-2026/capitulo-09-declaraciones-informativas-iva-379/declaracion-resumen-anual-modelo-390/obligados-presentar-declaracion.html
- AEAT, pagos fraccionados 130/131 y regla del 70 % al iniciar actividad: https://sede.agenciatributaria.gob.es/Sede/irpf/retenciones-ingresos-cuenta-pagos-fraccionados/pagos-fraccionados.html
- AEAT, modelo 347: exclusiones por estimación objetiva y obligación de incluir compras anotables del régimen simplificado: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/folleto-actividades-economicas/8-declaraciones-informativas/8_2-declaracion-anual-operaciones-terceros-347.html
- AEAT, modelo 390: exoneración y casos adicionales sin obligación de autoliquidación periódica: https://sede.agenciatributaria.gob.es/Sede/ayuda/calendario-contribuyente/calendario-contribuyente-2026/recuerde/otras-cuestiones-interes.html
- AEAT, pagos fraccionados 130/131 y excepciones: https://sede.agenciatributaria.gob.es/Sede/irpf/retenciones-ingresos-cuenta-pagos-fraccionados/pagos-fraccionados.html
- AEAT, novedades normativas 2026: cambios del modelo 130 desde 2027 y prórroga de límites de módulos: https://sede.agenciatributaria.gob.es/Sede/irpf/novedades-impuesto/novedades-normativa-2026.html
- BOE, Real Decreto-ley 43/2026, de 24 de noviembre: https://www.boe.es/buscar/doc.php?id=BOE-A-2026-24701
- AEAT, declaración del IAE y exenciones: https://sede.agenciatributaria.gob.es/Sede/declaraciones-informativas-otros-impuestos-tasas/impuesto-sobre-actividades-economicas/tengo-que-presentar-declaracion-iae.html
- BOE, LGSS, artículo 305.2.b: https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724
- Registro Mercantil Central, vigencia de la certificación y distinción entre denominación, marca y dominio: https://www.rmc.es/informacion/denominacionsocial.aspx
- OEPM, marcas y nombres comerciales: https://www.oepm.es/es/

La guía distingue el NIF-IVA/ROI/VIES del EORI. La obligación de cada registro, la localización del servicio y la presentación del modelo 349 dependen de la operación concreta; las tareas se redactan como comprobaciones y no como obligaciones automáticas.

## 4. Aislamiento y seguridad

- La página principal se modifica solo para corregir textos, validaciones, precisión monetaria, enlace RETA y cargar el nuevo script específico.
- No se ha editado `app.js`, `styles.css`, `premium-document-upload.js`, `premium.html`, `presupuesto.html` ni otras secciones.
- El primer script inline permanece intacto. El segundo ya difería de la base en la rama; se actualizó su hash CSP tras calcularlo sobre el contenido exacto. Los dos hashes declarados coinciden ahora con sus respectivos scripts; el segundo se ha recalculado de nuevo tras incorporar la actualización ambiental (hash `sha256-Zi+44AYq5fGmXRuciCM2m1L1DuAxZOnSKRxoLv7mt5M=`).
- No se han tocado autenticación, Supabase, pagos, formularios compartidos ni permisos.
- No se ha fusionado la rama con `main` ni se ha desplegado.

## 5. Dependencias externas y bloqueos de producción

- La revisión de solo lectura de `privacidad.html` muestra que la identidad, NIF, domicilio y correo del responsable del tratamiento siguen como campos pendientes. El propio documento declara que es un borrador y que la política de cookies está pendiente de revisión.
- Se comprobó que `contacto.html` carga `contacto-form.js`: tras iniciar sesión, el botón de envío se habilita y el formulario envía asunto, mensaje y el valor de la casilla de consentimiento a la función Supabase `notify-owner`. Esto contrasta con la política de privacidad todavía incompleta. `presupuesto.html`, en cambio, mantiene el formulario desactivado.
- `aviso-legal.html` confirma que la información del responsable y la política definitiva deben completarse antes de activar nuevos formularios de recogida de datos.
- Se registra como EMP-027, prioridad alta y dependencia externa. No se modifica ninguna de esas páginas en esta auditoría, por estar fuera del alcance asignado.
- **Bloqueo:** no activar nuevas funciones de recogida de datos. El formulario de contacto existente requiere revisión inmediata por el responsable del sitio y asesoría de privacidad: completar la identidad del responsable, finalidades, bases jurídicas, destinatarios, conservación, derechos, política de cookies y mecanismo de consentimiento válido. La revisión del banner real, de los registros y de las llamadas de red debe hacerse en una auditoría global de privacidad. No se modifica aquí el formulario ni su función de servidor.

## 6. Pendiente antes de integrar

1. Abrir la página en navegador real y revisar consola y red.
2. Probar teclado, lector de pantalla, móvil, zoom e impresión.
3. Confirmar que el navegador anuncia los mensajes de validación correctamente.
4. Comprobar el flujo de la hoja de ruta con y sin local/contratación.
5. Ejecutar pruebas de navegador real de las siete variantes internacionales, validar accesibilidad del selector condicional y confirmar las reglas tributarias aplicables a cada supuesto concreto.
6. Confirmar en navegador la validación del capital SL vacío, además de los importes inferiores al mínimo.
7. Revisión humana del diff y aprobación antes de fusionar.

**Conclusión:** parche funcional aislado preparado y probado a nivel lógico. No debe considerarse desplegado ni plenamente validado en navegador hasta completar las pruebas pendientes.


### FIX-024 — Actualización ambiental autonómica de Andalucía (Ley 2/2026)
- La guía general ahora advierte que los trámites ambientales dependen de actividad y municipio, y distingue la nueva regulación andaluza de las referencias estatales/autonómicas generales.
- En Andalucía, desde el 20/06/2026, la Ley 2/2026 para la Gestión Ambiental sustituyó la calificación ambiental de la Ley 7/2007 por la licencia ambiental municipal para las actuaciones incluidas en su anexo I. La licencia, cuando proceda, debe obtenerse antes de presentar la declaración responsable de inicio u obtener otras autorizaciones sustantivas.
- La hoja de ruta local incorpora una comprobación para distinguir licencia ambiental, declaración responsable de efectos ambientales, AAU y AAI según categoría y alcance; no afirma que todas las actividades necesiten licencia.
- Fuentes oficiales: BOE Ley 2/2026 https://www.boe.es/eli/es/an/l/2026/03/12/2/con ; Junta de Andalucía, ámbito y procedimiento de licencia ambiental https://www.juntadeandalucia.es/medioambiente/portal/areas-tematicas/prevencion-y-calidad-ambiental/prevencion-ambiental/licencia-ambiental.
- Verificación estática del texto y referencias realizada; queda pendiente la determinación individual por municipio, actividad y anexo I, así como pruebas de navegador real.


### FIX-025 — Requisitos sanitarios y formación alimentaria
- En la ruta de hostelería/alimentación se diferencia el registro autonómico habitual para establecimientos minoristas (por ejemplo, bares y restaurantes) del RGSEAA, aplicable a otras categorías de producción, transformación, almacenamiento, distribución o importación según el alcance de la actividad.
- Se precisa que el operador alimentario debe garantizar formación en higiene adaptada al puesto y poder acreditarla; no existe un carnet oficial único de manipulador ni una homologación estatal general de cursos.
- Se añaden enlaces oficiales AESAN sobre formación, preguntas frecuentes de registros y consulta del RGSEAA.
- Fuentes: https://aesan.gob.es/seguridad-alimentaria/higiene-alimentos/manipuladores-alimentos · https://www.aesan.gob.es/es/operadores-economicos/preguntas-y-respuestas-frecuentes · https://www.aesan.gob.es/registro-sanitario/empresas-alimentarias.
- Revisión estática completada; confirmar el trámite registral concreto con la autoridad sanitaria autonómica según actividad y distribución de productos.


### FIX-026 — Requisitos agrarios, ganaderos y profesiones reguladas (EMP-035)
- La ruta agraria deja de usar una indicación genérica y distingue REAFA, REGA, ROPO y cuaderno de explotación.
- Se informa de la inscripción obligatoria en REAFA para explotaciones agrarias/forestales/agroforestales, salvo producción destinada exclusivamente al consumo doméstico privado, y del plazo general de un mes para alta/modificación.
- Se advierte que una explotación ganadera no puede comenzar sin la inscripción y el código REGA; los requisitos adicionales dependen de especie, instalaciones y ordenación sectorial.
- ROPO se limita a los sectores/actividades sujetos (suministro, tratamientos, asesoramiento y usuarios profesionales de fitosanitarios), no a toda explotación de forma automática.
- Se incorpora la comprobación de anotaciones de fertilización en el cuaderno desde 1/1/2026, remitiendo a los umbrales y excepciones oficiales.
- La tarea de profesiones reguladas ahora exige identificar la profesión concreta y evita sugerir que toda actividad profesional requiere colegiación; se añade el Código de Profesiones Reguladas del BOE.
- Fuentes oficiales: REAFA https://www.juntadeandalucia.es/servicios/sede/tramites/procedimientos/detalle/11737.html ; REGA https://www.juntadeandalucia.es/servicios/sede/tramites/procedimientos/detalle/183.htm ; ROPO https://www.juntadeandalucia.es/organismos/agriculturapescaaguaydesarrollorural/areas/agricultura/sanidad-vegetal/paginas/ROPO-sectores.html ; cuaderno https://www.juntadeandalucia.es/organismos/agriculturapescaaguaydesarrollorural/areas/agricultura/cuaderno-explotacion.html ; Código de Profesiones Reguladas https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=536&modo=1&tipo=L.

### FIX-027 — Corrección estructural de referencias HTML (EMP-036)
- Se corrige una apertura de lista mal formada en el bloque de fuentes (<code>&lt;ul&lt;li&gt;</code>) y se elimina un carácter &gt; aislado entre enlaces.
- El cambio es solo HTML de presentación; no modifica scripts inline ni hashes CSP.
- Pendiente de inspección del DOM y pruebas de teclado/lector en navegador real.


### FIX-028 — Garantías legales y hojas de reclamaciones Hoj@ (EMP-037)
- La ruta de comercio ahora diferencia la garantía legal según el tipo de suministro: bienes nuevos (tres años), bienes usados (posible pacto individual con mínimo de un año), contenidos/servicios digitales puntuales (dos años) y suministro digital continuo (durante el período contratado).
- Se corrige la referencia imprecisa a hojas de reclamaciones «cuando procedan». En Andalucía, las empresas que comercializan bienes o prestan servicios deben disponer de hojas en papel y darse de alta en Hoj@ Empresas para el formato electrónico. Se añade la comprobación de cartel oficial/QR, entrega inmediata y gratuita de la hoja en papel y contestación en diez días hábiles.
- Se incorpora la Orden de 24/04/2026 que regula el sistema electrónico Hoj@ y actualiza modelos/cartelería, junto con la información de Consumo Responde y el texto consolidado de la Ley General de Consumidores y Usuarios.
- Fuentes: https://www.juntadeandalucia.es/boja/2026/82/1 · https://www.consumoresponde.es/art%C3%ADculos/obligaciones_de_las_empresas_en_materia_de_quejas_y_reclamaciones_en_andalucia · https://www.boe.es/buscar/act.php?id=BOE-A-2007-20555.
- El segundo script inline ha cambiado por la nueva redacción de la matriz; ambos hashes CSP se han recalculado y verificado sobre el contenido exacto. El primer hash permanece idéntico. Pruebas de navegador real pendientes.


### FIX-029 — Información legal y contratación electrónica (EMP-038)
- La ruta de negocio online detalla la información general que debe estar accesible de forma permanente, fácil, directa y gratuita: identidad/denominación, domicilio, correo y medios de contacto directo, más datos registrales/fiscales cuando procedan.
- Para contratación electrónica se añaden los elementos previos del art. 27 LSSI: pasos de contratación, archivo y acceso al documento contractual, medios de identificación/corrección de errores, idiomas y condiciones generales que puedan almacenarse y reproducirse.
- Fuente oficial: BOE, Ley 34/2002, arts. 10 y 27: https://www.boe.es/buscar/act.php?id=BOE-A-2002-13758.
- Se modifica el segundo script inline; el hash CSP se recalcula y se sincroniza. Pruebas de navegador real y comprobación de la implementación concreta del proceso de compra pendientes.


### FIX-030 — Información de precios y facturación para comercio (EMP-039)
- La ruta de ventas añade una comprobación específica de precios y facturación: precio final claro y visible (incluido escaparate cuando proceda), precio por unidad de medida cuando resulte obligatorio y con sus excepciones, tarifas de servicios y prohibición de cobrar por encima del precio anunciado.
- Se aclara que la factura simplificada solo puede utilizarse cuando concurran sus supuestos y límites reglamentarios; se destaca la obligación de factura completa cuando el destinatario actúe como empresario/profesional o la solicite para ejercer un derecho tributario, junto con la conservación de justificantes.
- Se incorporan referencias oficiales: Decreto Legislativo 1/2012, texto refundido de la Ley del Comercio Interior de Andalucía, Real Decreto 3423/2000 y Reglamento de facturación (Real Decreto 1619/2012).
- El cambio afecta al segundo script inline; el hash CSP se ha recalculado y sincronizado. El primer script inline conserva su hash. La verificación en navegador real sigue pendiente.


### FIX-031 — Precios anteriores en rebajas y promociones (EMP-040)
- La ruta comercial añade una tarea cuando se anuncien descuentos o promociones: mostrar con claridad el precio anterior junto al reducido; el precio anterior es, como regla general, el menor aplicado al mismo producto en los 30 días precedentes.
- Se reflejan las excepciones legales para productos puestos a la venta por primera vez y determinados productos perecederos (alimentos frescos y bebidas con plazo corto de caducidad que puedan deteriorarse o caducar rápidamente).
- Se exige revisar condiciones, productos incluidos, período de vigencia y disponibilidad de existencias de la promoción, con referencia al texto refundido de la Ley del Comercio Interior de Andalucía, arts. 60 bis y 61, en su redacción consolidada vigente.
- El segundo script inline cambia; su hash CSP se recalcula y sincroniza. Pruebas de navegador real pendientes.
