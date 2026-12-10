# PROTOCOLO DE EJECUCIÓN DE PRUEBAS EN STAGING

**Código:** QA-STAGING-EXEC-001  
**Ámbito:** Plataforma ITPRF Andalucía  
**Estado:** Protocolo documental; ejecución pendiente de disponer de un entorno STAGING verificado  
**Documentos relacionados:**
- `docs/MATRIZ-PRUEBAS-REGRESION-SEGURIDAD.md`
- `docs/CATALOGO-PRUEBAS-AUTENTICACION-ENDPOINTS.md`
- `docs/MATRIZ-DEPENDENCIAS-CONTROLES-PLATAFORMA.md`

## 1. Objetivo

Definir una secuencia controlada, reproducible y reversible para ejecutar las pruebas de autenticación, autorización, aislamiento de datos, gestión documental y regresión en un entorno separado de producción.

Este protocolo no crea ni configura el entorno, no genera usuarios reales, no modifica políticas ni despliega funciones. Esas operaciones requieren acceso y autorización específicos. No se debe comenzar una prueba dinámica hasta demostrar que el destino es STAGING y no producción.

## 2. Principio rector: preservar el sistema

1. Producción permanece fuera del alcance.
2. No realizar cambios en código, esquema, RLS, Storage, secretos, Auth, Edge Functions o configuración para facilitar una prueba.
3. No ejecutar SQL de escritura ni llamadas administrativas durante la fase de diagnóstico.
4. No probar con expedientes, documentos, tokens o datos personales reales.
5. No ejecutar pruebas destructivas, de carga o de concurrencia intensa sin límites acordados y entorno aislado.
6. No fusionar PR ni desplegar como resultado de una prueba.
7. Si el destino, la cuenta o la propiedad de los datos no pueden confirmarse, detener únicamente ese caso y continuar los casos independientes seguros.
8. Registrar toda hipótesis y no convertirla en resultado verificado.

## 3. Puerta de entrada: confirmar el entorno

Antes de cualquier petición:

| Control | Evidencia necesaria | Si no se cumple |
|---|---|---|
| STG-01 | Identificador del proyecto Supabase de pruebas | No ejecutar |
| STG-02 | URL de la web de pruebas | No ejecutar |
| STG-03 | Confirmación de que el proyecto no es producción | No ejecutar |
| STG-04 | SHA del frontend y de las Edge Functions probadas | Registrar bloqueo |
| STG-05 | Configuración efectiva de `verify_jwt` por función | No inferir del código |
| STG-06 | Esquema, migraciones y versión de datos de prueba | Registrar bloqueo |
| STG-07 | Inventario de RLS, grants, Storage y políticas aplicables | No probar propiedad de datos sin ello |
| STG-08 | Plan de restauración/limpieza de datos sintéticos | No crear datos |
| STG-09 | Límites de coste, tasa y proveedor externo | No ejecutar pruebas de abuso/carga |
| STG-10 | Responsable autorizado del entorno y contacto de emergencia | No iniciar ejecución coordinada |

### Regla de identificación del proyecto

Comparar el project ref, URL y configuración con un inventario aprobado de entornos. No confiar solo en el nombre visible del proyecto ni en variables de entorno ambiguas. Nunca imprimir claves privadas, JWT, contraseñas o secretos en informes.

## 4. Preparación de perfiles sintéticos

Los perfiles se deben crear exclusivamente en STAGING mediante el procedimiento autorizado del equipo responsable. No se deben crear ni elevar usuarios en producción.

| Código | Perfil sintético | Preparación |
|---|---|---|
| A0 | Anónimo | Sin sesión |
| A1 | Token inválido/caducado | Token de prueba no válido; no registrar su contenido |
| A2 | Usuario gratuito | Cuenta sin entitlement Premium |
| A3 | Premium activo | Cuenta con entitlement de prueba vigente |
| A4 | Premium suspendido/caducado | Cuenta con estado de prueba controlado |
| A5 | Admin sin AAL2 | Cuenta admin de prueba con AAL insuficiente |
| A6 | Admin con AAL2 | Cuenta admin de prueba con MFA completado |
| A7 | Propietario/creador | Solo si el modelo de roles lo contempla |
| A8 | Segundo usuario independiente | Cuenta separada para pruebas de acceso cruzado |

### Reglas de seguridad de cuentas

- No reutilizar la cuenta personal del propietario de producción.
- No elevar roles mediante edición directa de tablas sin procedimiento aprobado.
- Guardar credenciales de prueba en un gestor autorizado; nunca en el repositorio, documentos, logs o tickets.
- Separar la identidad de cada perfil; no simular dos usuarios cambiando un campo enviado por el navegador.
- Revocar o limpiar cuentas de prueba al terminar, siguiendo el procedimiento del entorno.

## 5. Datos sintéticos y aislamiento

Preparar únicamente después de superar la puerta de entrada:

- Expediente EXP-A propiedad de A2/A3, con documentos sintéticos.
- Expediente EXP-B propiedad de A8, con documentos sintéticos distintos.
- Documento DOC-A asociado a EXP-A y DOC-B asociado a EXP-B.
- Identificadores aleatorios no relacionados con personas reales.
- Datos tributarios artificiales con resultados esperados calculados independientemente.
- Archivos benignos: PDF válido, archivo vacío, extensión no admitida, tamaño por encima del límite de prueba acordado y nombre con caracteres especiales.

No incluir nombres, NIE, pasaportes, domicilios, teléfonos, historiales migratorios ni información bancaria reales. Si un motor exige formato de identificación, usar valores expresamente reservados para pruebas y no atribuibles a personas.

## 6. Secuencia de ejecución

### Fase 0 — Línea base de solo lectura

1. Registrar commit de frontend y SHA de cada Edge Function.
2. Registrar proyecto y entorno.
3. Obtener configuración efectiva de JWT por función.
4. Documentar contratos de entrada/salida consumidos por la interfaz.
5. Inventariar políticas RLS, grants, buckets y políticas Storage.
6. Confirmar que no hay cambios pendientes en el entorno que invaliden la línea base.
7. Guardar evidencia saneada.

**Salida:** ficha de línea base. No se hacen cambios.

### Fase 1 — Autenticación y autorización

Orden:
1. `premium-access`
2. Motores tributarios Premium.
3. `extranjeria-premium`
4. Funciones de documentos.
5. Administración y revisión jurídica.
6. `premium-itp-vehicle-lookup`
7. `site-activity`
8. `notify-owner`
9. `itprf-site-assistant`

Para cada endpoint:
- Probar A0 y A1.
- Probar A2 y A4.
- Probar A3.
- Probar A5 y A6 en rutas administrativas.
- Probar cuerpo inválido, método no admitido y errores.
- Verificar que la identidad/rol se deriva de la sesión validada y no de parámetros del cliente.
- Comparar efectos de datos antes/después.

**No reutilizar tokens ni incluirlos en evidencia.** Los casos de sesión caducada deben prepararse con cuentas/tokens de prueba y manejarse sin revelar su contenido.

### Fase 2 — Aislamiento y propiedad

Con dos usuarios independientes:
1. A consulta EXP-A: permitido según política.
2. A intenta consultar EXP-B: denegado.
3. B intenta consultar EXP-A: denegado.
4. B intenta modificar o borrar DOC-A: denegado.
5. A intenta utilizar una URL firmada de DOC-B: denegado.
6. Probar referencias, UUID y rutas manipuladas.
7. Comprobar que los rechazos no revelan metadatos ni existencia de recursos ajenos.
8. Comprobar que los objetos y registros permanecen intactos tras los rechazos.

**Criterio P0:** cualquier acceso cruzado bloquea la validación del servicio.

### Fase 3 — Storage y documentos

1. Subida de PDF válido dentro del límite.
2. Subida de archivo vacío.
3. Archivo con extensión permitida y contenido no coincidente.
4. Extensión no permitida.
5. Tamaño superior al límite.
6. Nombre con traversal y caracteres de control.
7. URL firmada vigente y caducada.
8. Acceso con usuario distinto.
9. Fallo simulado de extracción/proveedor, si puede hacerse sin afectar servicios compartidos.
10. Comprobar coherencia entre objeto, metadatos y expediente.

No realizar borrados masivos. La limpieza final debe limitarse a los IDs sintéticos creados para la prueba.

### Fase 4 — Regresión funcional de motores

Ejecutar los casos de las matrices funcionales con datos patrón y resultados esperados revisados independientemente. Separar:
- resultado del motor,
- representación en UI,
- contrato JSON,
- redondeo,
- fuente normativa y fecha,
- restricciones/exclusiones del alcance.

No modificar fórmulas durante la prueba. Si aparece discrepancia, guardar caso mínimo reproducible y abrir incidencia; no corregir directamente en STAGING sin flujo de cambio.

### Fase 5 — IA, límites y proveedores externos

- Verificar límites de entrada y salida.
- Medir rate limit y cuotas con volumen bajo y autorizado.
- Probar prompt injection con texto sintético.
- Verificar que no se filtran claves, prompts privados ni datos de terceros.
- Simular fallo de proveedor solo si existe mecanismo aislado de prueba.
- Medir coste/consumo por lote.
- No realizar pruebas de denegación de servicio ni carga alta.

### Fase 6 — Regresión integral

1. Repetir los flujos críticos de interfaz.
2. Verificar que la navegación y los formularios conservan contratos.
3. Comprobar que un usuario no Premium no obtiene funciones Premium.
4. Comprobar que un usuario Premium no accede a recursos de otros.
5. Comprobar que MFA sigue protegiendo administración.
6. Repetir casos de cálculo patrón.
7. Revisar logs saneados y ausencia de errores nuevos.
8. Comparar línea base y estado final.

## 7. Límites operativos

- Empezar con una petición por caso y concurrencia 1.
- No lanzar bucles automáticos ni escaneos indiscriminados.
- Definir límites de tasa, duración y coste antes de pruebas de carga.
- Detener un caso si aparecen errores 5xx repetidos, latencia anómala, coste inesperado o efectos sobre otros servicios.
- No probar envío real de notificaciones a destinatarios externos; usar proveedor/buzón de pruebas.
- No ejecutar flujos que creen citas, pagos, comunicaciones oficiales o trámites reales.
- No probar monitores con llamadas que publiquen, modifiquen o disparen procesos externos.

## 8. Gestión de fallos y rollback

### Clasificación

- **P0:** acceso no autorizado, exposición de secretos/datos, alteración o pérdida de expedientes, bypass MFA.
- **P1:** entitlement incorrecto, fallo de autorización relevante, cálculo fiscal materialmente erróneo.
- **P2:** regresión acotada con alternativa segura, contrato o validación defectuosa.
- **P3:** presentación, texto o mejora menor.

### Respuesta

1. Detener el caso afectado y cualquier caso que pueda agravar el incidente.
2. No intentar corregir directamente en el entorno.
3. Preservar evidencia saneada y estado antes/después.
4. Identificar endpoint, SHA, entorno y perfil sintético.
5. Notificar al responsable técnico del entorno por el canal autorizado.
6. Si hay exposición de datos o secretos, aplicar el procedimiento de incidente del proyecto; no copiar el secreto al ticket.
7. Reanudar solo con autorización del responsable y entorno estable.

### Rollback

La ejecución ordinaria no debe requerir rollback porque no debe cambiar código ni configuración. Para datos sintéticos:
- Registrar los IDs creados.
- Limpiar solo esos IDs mediante procedimiento aprobado.
- Verificar que no se han borrado datos ajenos.
- Si una prueba provoca una modificación no prevista, no improvisar SQL de reversión: detenerse y escalar.

## 9. Plantilla de registro de caso

| Campo | Valor |
|---|---|
| ID de caso | |
| Endpoint/función | |
| Motor/código canónico | |
| Commit/SHA | |
| Proyecto STAGING | |
| Fecha y zona horaria | |
| Perfil sintético | |
| Petición saneada | |
| Resultado esperado | |
| HTTP/resultado obtenido | |
| Estado | NOT RUN / PASS / FAIL / BLOCKED |
| Estado de datos antes/después | |
| Evidencia saneada | |
| Incidencia | |
| Ejecutor/revisor | |

No registrar tokens, contraseñas, claves, documentos completos ni datos personales.

## 10. Criterios de aceptación por fase

| Fase | Criterio mínimo |
|---|---|
| 0 | Entorno y SHA identificados; línea base íntegra |
| 1 | Rechazo de anónimo, gratuito, suspendido y admin sin MFA donde corresponda; acceso correcto para perfiles autorizados |
| 2 | Cero lecturas/escrituras cruzadas entre A y B |
| 3 | Tipos, tamaños, propiedad, URLs y coherencia documental comprobados |
| 4 | Casos patrón y contratos pasan; discrepancias normativas registradas |
| 5 | Sin filtración, abuso no acotado ni coste fuera de límite |
| 6 | Flujos críticos y pruebas de regresión pasan |

Una fase no se declara aprobada por haber completado su lista: todos los casos aplicables deben tener evidencia y estado. Los casos bloqueados o no ejecutados permanecen visibles.

## 11. Entregables de ejecución

Al finalizar cada fase:
1. Registro de casos con PASS/FAIL/BLOCKED/NOT RUN.
2. Evidencias saneadas.
3. Incidencias clasificadas por severidad.
4. Lista de pruebas no ejecutadas y causa.
5. Comparación con línea base.
6. Recomendación de continuar, corregir o detener.
7. Firma/revisión técnica; revisión normativa separada cuando afecte a cálculos.

## 12. Bloqueos actuales conocidos

La ejecución dinámica no debe declararse iniciada hasta disponer de:
- Confirmación verificable de proyecto Supabase STAGING separado.
- URL de frontend STAGING.
- Cuentas sintéticas A0–A8 y perfiles/entitlements preparados por el responsable autorizado.
- Configuración efectiva de funciones y políticas RLS/Storage del entorno.
- Procedimiento de limpieza de datos sintéticos.
- Límites de coste/tasa y proveedor de pruebas.

La falta de estos elementos no impide continuar con revisión estática, elaboración de casos, revisión de contratos o pruebas unitarias locales no destructivas.

## 13. Estado final de este protocolo

**Protocolo redactado. Ejecución: NOT RUN.**

No se ha accedido a STAGING ni se ha probado producción. No se han creado usuarios, modificado datos, permisos, RLS, Storage, secretos, funciones o despliegues. No existe certificación de seguridad derivada de este documento.
