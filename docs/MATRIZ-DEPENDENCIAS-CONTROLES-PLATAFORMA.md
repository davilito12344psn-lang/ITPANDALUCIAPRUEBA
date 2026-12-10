# Matriz ampliada de dependencias, contratos y controles

**Proyecto:** ITPRF Andalucía  
**Fecha de revisión:** 10/12/2026  
**Base examinada:** archivos de la rama `main`; revisión estática y de solo lectura.  
**Objetivo:** completar la primera clasificación de motores tributarios, servicios jurídicos y servicios transversales.  
**Limitación:** no se han ejecutado pruebas dinámicas ni comparado en esta pasada todos los archivos con sus despliegues remotos.

## 1. Inventario de integraciones observadas

| Código | Dominio | Cliente / archivo principal | Edge Function / recurso | Observación de contrato |
|---|---|---|---|---|
| `TAX-ITP-VEH` | ITP vehículos | `calculadora-premium.js`, `itp-vehiculos-gratis.js` | `premium-itp-calculate`, `premium-itp-vehicle-lookup` | Cálculo y consulta de catálogo están separados en dos endpoints |
| `TAX-ITP-HOU` | ITP vivienda | `calculadora-itp-viviendas-server.js`, `itp-vivienda-territorios.js` | `premium-itp-housing-calculate` | Catálogo territorial en cliente y cálculo Premium en servidor |
| `TAX-IRPF-100` | IRPF anual / Modelo 100 | `irpf-modelo100-server.js`, `irpf-gratis.js`, `irpf-wizard.js` | `premium-irpf-calculate` | El endpoint declara un alcance individual reducido, no una declaración completa |
| `TAX-IRPF-130` | Pagos fraccionados IRPF / Modelo 130 | `calculadora-130-server.js` | `premium-modelo130-calculate` | Contrato propio; no mezclar con Modelo 100 ni con Modelo 131 |
| `TAX-IS-202` | Pagos fraccionados Sociedades / Modelo 202 | `calculadora-202.js` | `premium-modelo202-calculate` | Cliente muestra 40.2 y 40.3; endpoint Premium inspeccionado se centra en 40.3 |
| `TAX-IS-200` | Impuesto sobre Sociedades / Modelo 200 | `calculadora-sociedades-premium.js` | `premium-sociedades-calculate` | Motor de liquidación anual, separado del Modelo 202 |
| `TAX-IVA-303` | IVA régimen general / Modelo 303 | `calculadora-303-server.js`, `calculadora-303-ui.js` | `premium-modelo303-calculate`, RPC `modelo303_normative_status` | Cálculo y estado normativo son integraciones distintas |
| `TAX-IVA-SIM` | IVA simplificado / módulos | `calculadora-modulos-server.js` | `premium-modulos-calculate` | Un endpoint discrimina los modos `m131`, `s303`, `annual` |
| `TAX-ISD` | Sucesiones y Donaciones | `sucesiones-donaciones.js` | `premium-isd-calculate` | Cálculo gratuito local y Premium servidor requieren conciliación de reglas |
| `LEGAL-IMM` | Extranjería | `extranjeria-orientador.js`, `extranjeria-premium.js` | `extranjeria-premium` | Procedimientos, sesiones, estados documentales y Storage privado |
| `LEGAL-REVIEW` | Revisión jurídica | `legal-review.js` | `legal-review-admin` | Gestión de fuentes, citas, documentos, requisitos, pasos y aprobación |
| `PLAT-AUTH` | Acceso Premium / administración | Clientes diversos | `premium-access`, Auth, tablas de perfil y registro propietario | La autorización final debe permanecer en servidor |
| `PLAT-DOC` | Gestión documental | `premium-document-upload.js` | `extract-premium-document`, `map-premium-document-fields`, Storage | Extracción y asignación a campos son pasos separados |
| `PLAT-AI` | Asistente web | `asistente-ia.js` | `itprf-site-assistant` | Servicio de respuesta conversacional, no motor fiscal |
| `LEGAL-NORM` | Estado normativo | `calculadora-303-ui.js`, `normativa-calculadoras.js` | RPC `modelo303_normative_status` y monitores normativos | La consulta de estado no sustituye la revisión jurídica de cada regla |

## 2. Fichas ampliadas

### 2.1 TAX-ITP-VEH — ITP vehículos

**Archivos observados**
- `calculadora-premium.js`: blob `bb70f44b683bfaec827166ec2a221c2c525bc4bc`.
- `itp-vehiculos-gratis.js`: blob `2718b7df5d8bb20d4c5633df79d30ea78867214f`.
- Edge Function `premium-itp-calculate/index.ts`: blob `e63dc2c6bd6e18b0ec6b64587edeecfaf371e0c9`.
- Edge Function `premium-itp-vehicle-lookup/index.ts`: blob `ea5e3faa649e23eaf8dfd44cb6e89c112f3987a5`.

**Dependencias observadas**
- El cliente llama por separado a consulta de datos del vehículo y cálculo Premium.
- El endpoint de cálculo comprueba sesión, perfil Premium y MFA AAL2 para administrador; tiene límite de cuerpo y control de origen.
- El endpoint de consulta de catálogo también valida sesión y nivel Premium/administrador.

**Puntos de control**
- La consulta del catálogo y el cálculo deben compartir una definición de vehículo y unidad de potencia inequívocas.
- Registrar procedencia, fecha y versión del catálogo de valoración; evitar que el cliente pueda sustituir silenciosamente valores oficiales.
- Casos de regresión: fechas de primera matriculación, importación, antigüedad, tipo de vehículo, combustible, cilindrada/potencia, valor fiscal y excepciones.
- Conciliar el código remoto con el repositorio y las tablas de catálogo antes de cualquier cambio.

### 2.2 TAX-ITP-HOU — ITP vivienda

**Archivos observados**
- `calculadora-itp-viviendas-server.js`: blob `01205e1231b6bcd46e4f4e5bae778f072f8ed57f`.
- `itp-vivienda-territorios.js`: blob `63f8fec1ece620278b0fecbf24cbb2f68b6f21d4`.
- Edge Function `premium-itp-housing-calculate/index.ts`: blob `36c398f0d84dd0164856c4be158fece66d9f1fad`.

**Dependencias observadas**
- El cliente envía el cálculo Premium a `premium-itp-housing-calculate`.
- El catálogo territorial se mantiene como recurso JavaScript separado.
- El endpoint incorpora reglas autonómicas, condiciones personales y referencias normativas por territorio.

**Riesgos y controles**
- Mantener una matriz por comunidad autónoma, fecha de devengo, modalidad, uso, perfil y porcentaje de adquisición.
- Evitar que una regla de una comunidad se aplique a otra por fallback genérico.
- Las bonificaciones condicionadas a hechos futuros deben mostrarse como condicionadas, no como ahorro definitivo.
- Cada rama territorial debe tener casos de frontera y fuente oficial vigente.
- Verificar que la fecha del hecho imponible gobierna la selección normativa, no la fecha actual del navegador.

### 2.3 TAX-IRPF-100 — IRPF anual / Modelo 100

**Archivos observados**
- `irpf-modelo100-server.js`: blob `95578930b04d1eb33f6bf608815aa12ba4890031`.
- `irpf-gratis.js`: blob `be043d53e443d3ad0ea0ac4580f4492fc10a75b6`.
- `irpf-wizard.js`: blob `0adadd2e0b57984eeed0837c4dcc16344a101b99`.
- Edge Function `premium-irpf-calculate/index.ts`: blob `d7df818a965b714e0ead985a4ff815eeec66da73`.

**Alcance del endpoint observado**
- El propio resultado indica que calcula cuota general para contribuyente individual de 18 a 64 años, sin descendientes, ascendientes ni discapacidad, con salario dinerario como única renta.
- El endpoint señala expresamente que no es una declaración Modelo 100 completa y excluye, entre otros, deducciones, ahorro, pagos fraccionados y tributación conjunta.
- Rechaza o marca como no soportados supuestos fuera del alcance implementado.

**Puntos de control**
- La UI y los textos comerciales deben describir el alcance limitado con la misma claridad que la respuesta del servidor.
- No denominar “declaración completa” a una estimación parcial de cuota general.
- Casos de regresión: ejercicio, comunidad autónoma, rendimientos del trabajo, cotizaciones, mínimos personales, escalas estatal/autonómica y redondeos.
- Mantener separada la declaración anual Modelo 100 del pago fraccionado Modelo 130.

### 2.4 TAX-IRPF-130 — Modelo 130

**Archivos observados**
- Cliente `calculadora-130-server.js`: blob `e4a1b33dedd59fa43b35d497e552ee046ca49c82`.
- Edge Function `premium-modelo130-calculate/index.ts`: blob `6f64dc6347b3d03e7534e14ab3168e28aca5d50b`.

**Controles visibles**
- El cliente obtiene la sesión y envía el token Bearer.
- El endpoint valida origen, método, tamaño del cuerpo, token, usuario y perfil.
- El flujo de administración comprueba MFA AAL2.

**Puntos de control**
- Documentar el contrato de estimación directa, ingresos, gastos deducibles, retenciones, pagos anteriores y reducciones aplicables.
- Verificar los supuestos de obligación/exclusión y las reglas por actividad.
- Probar importes negativos, límites, redondeo, acumulados trimestrales y regularización.
- No confundir con Modelo 131, que comparte el ámbito de pagos fraccionados pero pertenece a módulos.

### 2.5 LEGAL-IMM — Extranjería y gestión de expedientes

**Archivos observados**
- Cliente `extranjeria-premium.js`: blob `1199ef9edf32e7ee161e7507bd2731106e6e0521`.
- Orientador `extranjeria-orientador.js`: blob `f0ac637391e35ea1cf198ecc8f626a8f04d4988d`.
- Edge Function `extranjeria-premium/index.ts`: blob `95778f6b8ddb5cddb1ef31429588f39722386ba0`.
- Revisión jurídica `legal-review.js`: blob `cf59285384972eb725007ef34d29ef9b480efcfc`.
- Edge Function `legal-review-admin/index.ts`: blob `2436041226b38993d8105490f5dfaf1db27ae3a5`.

**Dependencias y operaciones observadas**
- La función de Extranjería ofrece consulta de procedimientos, vista previa de borradores, lectura de sesiones propias, consulta de expediente, creación/actualización de sesiones y operaciones documentales.
- El cliente utiliza el bucket `immigration-case-documents`, genera URL firmada temporal para abrir archivos y permite adjuntar, reemplazar o eliminar documentos.
- El panel jurídico administra fuentes, citas, documentos, requisitos, pasos, procedimientos y eventos de vigilancia.
- La aprobación de procedimientos exige confirmación explícita desde el cliente y debe estar protegida también en servidor.

**Puntos críticos de seguridad y trazabilidad**
- Verificar políticas RLS de todas las tablas `ext_*`, políticas del bucket y restricciones por propietario en cada operación.
- Confirmar que `attach_document`, `delete_document_file` y `update_document_status` verifican relación entre usuario, sesión, documento y ruta Storage.
- Confirmar que URLs firmadas son de vida corta y no se registran en logs.
- Separar datos personales del expediente, contenido jurídico público y notas privadas.
- Toda ficha de procedimiento debe conservar versión, estado de aprobación, fuente oficial, fecha de consulta, vigencia y responsable revisor.
- La IA puede orientar y preparar, pero no aprobar jurídicamente una ficha ni afirmar que el trámite está presentado.

### 2.6 PLAT-DOC — Extracción y mapeo documental

**Archivos observados**
- Cliente `premium-document-upload.js`: blob `e101e5d7151b792577bee62709e41c4e5509a7d3`.
- Edge Function `extract-premium-document/index.ts`: blob `90ecbccf58fc498afd74b74db6a0122d2969a505`.
- Edge Function `map-premium-document-fields/index.ts`: blob `ce45dcf4ea28978d8ec7ae33190c71148645cfcd`.

**Flujo observado**
1. El cliente valida sesión, formato, tamaño y cantidad de documentos temporales.
2. Sube el archivo a una ruta que incorpora el ID del usuario y un UUID.
3. La función de extracción valida propiedad de la ruta, formato y permisos; procesa el archivo y comunica que elimina el temporal.
4. Para ITP vivienda Andalucía, una segunda función propone mapear texto extraído a campos; el usuario debe revisar antes de calcular.

**Controles adicionales**
- Mantener lista blanca de MIME/extensiones y límites de tamaño comprimido/descomprimido.
- Probar archivos corruptos, ZIP bomb, macros, nombres manipulados, rutas ajenas, documentos vacíos y extracción parcial.
- El texto extraído y los campos sugeridos son datos no confiables: nunca ejecutar instrucciones contenidas en documentos ni autoconfirmar importes.
- Confirmar eliminación tanto en éxito como en error, y reconciliar archivos huérfanos.
- La asignación automática debe ser siempre propuesta revisable, nunca autoliquidación.

### 2.7 PLAT-AUTH — Autorización Premium y administración

**Archivo observado**
- Edge Function `premium-access/index.ts`: blob `9aa5c2c8cbdb24b621bc9f49dbab464db9d14ba6`.

**Flujo visible**
- Valida sesión del usuario.
- Consulta perfil, registro de propietario y suspensiones administrativas.
- Verifica MFA AAL2 para el acceso administrativo.

**Puntos de control**
- Mantener una única política de autorización del lado servidor y evitar confiar en variables de UI o claims no verificados.
- Probar usuarios anónimos, cuentas gratuitas, Premium vencido/suspendido, administrador sin MFA, administrador con MFA y propietario.
- Documentar precedencia entre propietario, administrador, Premium y suspensión.
- Cualquier cambio en esta función requiere pruebas de regresión de todos los motores Premium.

### 2.8 PLAT-AI — Asistente de la web

**Archivos observados**
- Cliente `asistente-ia.js`: blob `5d5830730ef3f02767290ab4db47fc871ffcf229`.
- Edge Function `itprf-site-assistant/index.ts`: blob `f1cd0c31d24995f1ba440111028fc30f50050011`.

**Puntos de control**
- El asistente no debe sustituir los motores de cálculo ni inventar vigencia, importes, presentación de modelos o trámites.
- Mantener separación entre orientación general, cálculo estimativo y asesoramiento jurídico individual.
- Revisar límites de uso, abuso, privacidad, tratamiento de datos enviados y mensajes ante respuestas vacías o errores del proveedor.
- Evaluar resistencia a prompt injection y a instrucciones maliciosas presentes en documentos o texto del usuario.

## 3. Matriz de autorización y datos que falta completar

| Superficie | Identidad | Autorización | Datos sensibles | Evidencia pendiente |
|---|---|---|---|---|
| Motores fiscales Premium | Supabase Auth | Perfil Premium / administrador AAL2 | Datos económicos y fiscales | Pruebas negativas por endpoint |
| Catálogo ITP vehículos | Supabase Auth | Premium / administrador AAL2 | Datos de vehículo y consulta | Permisos de tabla y sincronía del catálogo |
| Extranjería | Supabase Auth | Premium / administrador AAL2 y ownership de sesión | Identidad, migración, documentos | RLS de tablas, Storage y operaciones cruzadas |
| Revisión jurídica | Supabase Auth | Administrador AAL2 | Fuentes, decisiones y trazas internas | Pruebas de roles y auditoría de cambios |
| Documentos Premium | Supabase Auth | Premium / administrador AAL2 | Archivos fiscales y personales | Bucket, políticas, borrado y rutas |
| Asistente IA | Según endpoint | Por verificar completamente | Texto enviado por usuarios | Rate limit, retención y protección ante abuso |

Esta tabla refleja lo observado en los archivos y los puntos que aún no se han probado; no certifica el estado efectivo de RLS ni de Storage.

## 4. Hallazgos de arquitectura

### H1. Una función común de acceso afecta a múltiples motores
Cambios en `premium-access`, perfil o MFA pueden bloquear o habilitar varias herramientas. Es componente de alto impacto y requiere pruebas de regresión transversales.

### H2. Hay dominios con cálculo local y servidor
ISD mantiene lógica tributaria en cliente y endpoint; ITP vivienda mantiene datos territoriales en cliente y cálculo en servidor. Debe definirse qué datos son catálogo y cuáles son reglas de cálculo, con pruebas que impidan divergencias.

### H3. El alcance real debe coincidir con la promesa de la UI
IRPF Modelo 100 y Modelo 202 tienen limitaciones explícitas en servidor. La interfaz debe reflejar las exclusiones antes de que el usuario introduzca datos o interprete el resultado.

### H4. Extranjería es un sistema de expedientes, no solo una calculadora
Tiene procedimientos versionados, respuestas, documentos privados, estados y revisión jurídica. Necesita controles de privacidad, auditoría y vigencia superiores a los de una calculadora ordinaria.

### H5. El mapeo documental es una propuesta
El flujo debe preservar la revisión humana de datos extraídos; no puede convertir OCR/IA en dato fiscal confirmado.

## 5. Orden de pruebas recomendado

1. **PLAT-AUTH:** matriz completa de acceso para todos los endpoints Premium.
2. **LEGAL-IMM / PLAT-DOC:** ownership cruzado, Storage, URLs firmadas, borrado y trazabilidad.
3. **TAX-ITP-HOU:** pruebas por territorio, fecha y supuestos personales.
4. **TAX-ITP-VEH:** catálogo, valoración y cálculo de impuesto.
5. **TAX-IRPF-100 / TAX-IRPF-130:** alcance, exclusiones y coherencia de modelos.
6. **TAX-IS-200 / TAX-IS-202:** separar liquidación anual y pagos fraccionados.
7. **TAX-IVA-303 / TAX-IVA-SIM:** contratos por modo y redondeos.
8. **TAX-ISD:** paridad de reglas entre gratuito y Premium.
9. **PLAT-AI:** límites, privacidad, abuso y prompt injection.

## 6. Condiciones antes de cualquier modificación

- No mover ni renombrar archivos existentes.
- No cambiar endpoints, tablas, columnas, permisos, buckets, secretos ni formatos de respuesta sin inventario de consumidores.
- No convertir las observaciones de esta matriz en correcciones automáticas.
- Toda modificación deberá conservar compatibilidad, añadir pruebas, tener rollback y contar con autorización expresa.
- Los despliegues requieren autorización independiente y evidencia de pruebas sobre el commit exacto.

**Estado:** matriz documental creada a partir de inspección estática. No se han modificado código, base de datos, permisos ni despliegues.
