# Informe de segunda fase — configurador y simulador

**Fecha:** 10/12/2026  
**Rama:** `main`  
**Archivo examinado:** `empresa-desde-cero.html`  
**SHA del archivo examinado:** `2aef4730e3dd7d2777993b01c72116348a8d5308`  
**Tipo de prueba:** análisis estático del código y recálculo manual de los casos descritos. No se dispone de ejecución real en navegador en esta fase.

## 1. Resultado de la revisión del configurador

Se ha inspeccionado la función `groups()`, el generador de HTML, los eventos de progreso y la acción de impresión.

| Dimensión | Caso revisado | Resultado estático |
|---|---|---|
| Forma jurídica | Autónomo | Rama propia; genera 036, RETA, gestión y revisión local. |
| Forma jurídica | SLU | Usa la rama de sociedad; etiqueta SLU. |
| Forma jurídica | SL | Usa la rama de sociedad; etiqueta SL. |
| Actividad | Servicios | Se mantiene la lista común; no añade bloque sectorial específico. |
| Actividad | Comercio | Añade obligaciones de consumo/venta y protección de datos. |
| Actividad | Online | Añade bloque comercio y bloque específico online. |
| Actividad | Hostelería | Añade bloque sanitario, alérgenos, trazabilidad y permisos locales. |
| Actividad | Agraria | Añade registros y comprobaciones sectoriales; el detalle fiscal se mantiene condicionado. |
| Actividad | Otra | Se apoya en comprobación de actividad y lista común. |
| Local | Sí | Añade urbanismo, apertura, obras, ambiente y condiciones del establecimiento. |
| Local | No | No añade el bloque de establecimiento. |
| Personal | Sí | Añade inscripción/CCC, alta previa, contrato, nómina, cotización y PRL. |
| Personal | No | No añade el bloque de contratación. |
| Regulada | Sí / desconocida | Añade comprobación de licencias y habilitaciones. |
| Regulada | No | No añade ese bloque. |
| Internacional | Sí | Añade una lista común para ROI/349, localización IVA, OSS y aduanas. |
| Internacional | No | No añade bloque internacional. |

**Limitación de cobertura:** la tabla comprueba ramas de código, no la ejecución de las 3 × 6 × 2 × 2 × 3 × 2 combinaciones en un navegador. Tampoco acredita que el listado sea jurídicamente completo para cada municipio, actividad y operación.

## 2. Hallazgos adicionales

Los dos primeros apartados amplían técnicamente los hallazgos EMP-002 y EMP-001 del informe inicial; no deben contarse como incidencias independientes. EMP-006 sí es un hallazgo nuevo.

### EMP-002 (ampliación técnica) — La lista internacional no separa UE de terceros países ni bienes de servicios
- **Prioridad:** Media.
- **Ubicación:** función `groups()`, parámetro `eu`, bloque `Operaciones internacionales`.
- **Evidencia:** el selector `wiz-eu` solo ofrece «No, solo España» o «Sí, dentro o fuera de la UE». Si la respuesta es sí, se genera siempre el mismo bloque de dos tareas. No hay preguntas sobre bienes/servicios, compras/ventas, importación/exportación ni país de destino.
- **Impacto:** la lista puede omitir pasos relevantes para aduanas, importación, exportación, IVA de servicios o ventas a distancia. También puede mencionar ROI/349 a usuarios cuyas operaciones no son intracomunitarias.
- **Corrección propuesta:** dividir en al menos dos preguntas independientes: operaciones intracomunitarias y operaciones con terceros países; recoger si se trata de bienes o servicios y si son compras o ventas. Generar tareas condicionadas y advertir que las reglas dependen del tipo de operación y país.
- **Estado:** Abierto; requiere diseño y contraste fiscal por escenarios.

### EMP-001 (confirmación técnica) — El simulador no valida ni explica importes inferiores al mínimo de capital de SL
- **Prioridad:** Media.
- **Ubicación:** campo `co-capital` y función `update()`.
- **Evidencia:** el campo permite `min="0"`; la función calcula `Math.max(0, Number(value)||0)`, por lo que 0 y cantidades entre 0 y 1 se muestran sin error. No hay validación condicional al elegir SL/SLU.
- **Impacto:** puede presentar un escenario inválido como si fuera una aportación de capital válida.
- **Corrección propuesta:** validar capital ≥ 1 € cuando se elija SL/SLU, mostrar un mensaje visible y accesible, y mantener el capital separado de los gastos iniciales. No convertir automáticamente el valor a 1 € sin avisar.
- **Estado:** Abierto.

### EMP-006 — Los importes negativos del simulador se corrigen silenciosamente
- **Prioridad:** Baja.
- **Ubicación:** función `update()`, cálculo de gastos iniciales, capital y mensualidades.
- **Evidencia:** cada importe se procesa mediante `Math.max(0, Number(value)||0)`. Un valor negativo no genera aviso; simplemente se convierte en cero. Los campos están fuera de un formulario con envío y no se ejecuta una validación de formulario.
- **Impacto:** el usuario puede creer que el simulador ha tenido en cuenta un dato que realmente ha descartado.
- **Corrección propuesta:** validar cada campo, marcar los valores inválidos y explicar el error; mantener cálculo separado hasta corregir el dato. Definir también límites razonables para importes extremos.
- **Estado:** Abierto.

## 3. Recálculo manual de los valores iniciales

Con los valores predeterminados del código:

| Escenario | Gastos iniciales | Capital separado | Coste mensual |
|---|---:|---:|---:|
| Autónomo | 525,00 € | 0,00 € | 90,00 € |
| SL/SLU | 943,19 € | 3.000,00 € | 90,00 € |

Cálculos:
- Autónomo: 0 + 25 + 100 + 300 + 100 = 525 €.
- SL/SLU: 0 + 250 + 150 + 18,19 + 25 + 100 + 300 + 100 = 943,19 €.
- Mensual: 0 + 60 + 0 + 30 = 90 €.

**Resultado:** las sumas implementadas coinciden con los importes de ejemplo y el capital está excluido del gasto inicial. Son cifras de demostración introducidas por la página, no tarifas oficiales ni presupuesto validado.

## 4. Seguridad y comportamiento del HTML generado

- Los títulos y descripciones incorporados al resultado proceden de constantes internas definidas en el propio script; los valores del usuario proceden de listas `select` cerradas. No se ha identificado una entrada de texto libre que se concatene en el HTML.
- El resultado se inserta mediante `innerHTML`; aunque las fuentes actuales son constantes internas, cualquier futura incorporación de texto externo o editable deberá escapar el contenido o utilizar creación de nodos y `textContent`.
- El progreso se calcula a partir de las casillas generadas y se actualiza al cambiar una casilla.
- El botón de imprimir permanece deshabilitado hasta generar la lista.
- La lista no se envía al servidor según el código revisado; esta conclusión es estática y no sustituye una prueba de red en navegador.
- No se ha podido comprobar consola, CSP efectiva, lector de pantalla, impresión real, móvil ni persistencia en navegador.

## 5. Incidencias de prueba y límites

- No se ha ejecutado un navegador automatizado ni una sesión real de la web.
- No se han modificado archivos de producción.
- No se ha desplegado ningún cambio.
- No se ha alterado `app.js`, `styles.css`, `premium-document-upload.js` ni ningún módulo ajeno.
- **CSP verificada estáticamente:** se calcularon los SHA-256 de los dos bloques `<script>` inline y ambos coinciden exactamente con los dos hashes declarados en `script-src`. No se detecta desajuste de hash en el archivo examinado.
- La matriz funcional es una lectura de ramas del código, no una prueba end-to-end.

## 6. Próximas acciones

1. Contrastar el contenido fiscal y societario completo con fuentes oficiales vigentes.
2. Diseñar la separación de operaciones UE/terceros países y bienes/servicios.
3. Definir validaciones de capital y de importes en el simulador.
4. Revisar accesibilidad de errores y avisos.
5. Resolver la verificación CSP y ejecutar pruebas de navegador antes de cualquier cambio de producción.
6. Actualizar el registro de hallazgos y preparar un parche aislado, reversible y limitado a esta página.


## 7. Fuentes oficiales específicas contrastadas en esta fase

- AEAT, adquisiciones y entregas intracomunitarias: https://sede.agenciatributaria.gob.es/Sede/iva/iva-operaciones-comercio-exterior/adquisiciones-entregas-intracomunitarias.html
- AEAT, identificación para operar con empresarios de la UE (ROI, VIES y NIF-IVA): https://sede.agenciatributaria.gob.es/Sede/iva/iva-operaciones-comercio-exterior/identificacion-realizar-operaciones-otros-empresarios-ue.html
- AEAT, importaciones y exportaciones de bienes con terceros países: https://sede.agenciatributaria.gob.es/Sede/iva/iva-operaciones-comercio-exterior/importaciones-exportaciones.html
- Seguridad Social/Importass, alta en trabajo autónomo y antelación máxima de 60 días: https://portal.seg-social.gob.es/wps/wcm/connect/importass/importass_contenidos/categorias/altas%2C%2Bbajas%2By%2Bmodificaciones/altas%2By%2Bafiliacion%2Bde%2Btrabajadores/alta_trabajo_autonomo
- BOE, texto consolidado de la Ley de Sociedades de Capital, artículo 4: https://www.boe.es/buscar/act.php?id=BOE-A-2010-10544
