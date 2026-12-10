# Auditoría — Tu empresa desde 0

## Alcance

Revisión exclusiva de `empresa-desde-cero.html` y de sus dependencias directas cuando ha sido necesario comprobar un enlace o una integración. No se han modificado módulos ajenos ni archivos de producción.

## Documentos

1. [Protocolo de auditoría](./PROTOCOLO_AUDITORIA.md)
2. [Primera inspección](./INFORME_PRIMERA_INSPECCION.md)
3. [Configurador, simulador y CSP](./INFORME_FASE_2.md)
4. [Revisión fiscal](./INFORME_FASE_3_REVISION_FISCAL.md)
5. [Socios, administradores y CIRCE](./INFORME_FASE_4_SOCIOS_CIRCE.md)
6. [Recorridos de botones y destinos](./INFORME_FASE_5_RECORRIDOS.md)
7. [Accesibilidad estática](./INFORME_FASE_6_ACCESIBILIDAD.md)
8. [Formas jurídicas y denominación](./INFORME_FASE_7_FORMAS_Y_NOMBRE.md)
9. [Pruebas de lógica del configurador y simulador](./INFORME_FASE_8_PRUEBAS_LOGICA.md)
10. [Enlaces externos](./INFORME_FASE_9_ENLACES.md)
11. [Registro consolidado de hallazgos](./REGISTRO_HALLAZGOS.md)
12. [Informe de correcciones aisladas y pruebas](./INFORME_CORRECCIONES_RAMA.md)

## Estado a 10/12/2026

- Protocolo: establecido.
- Hallazgos registrados: EMP-001 a EMP-003 y EMP-006 a EMP-023 (21 hallazgos únicos; EMP-004/005 fueron consolidaciones técnicas, no hallazgos adicionales).
- Pruebas lógicas: 432 combinaciones del configurador ejecutadas sin excepciones.
- Simulador: sumas base verificadas; defectos de validación confirmados.
- CSP: hashes inline recalculados y sincronizados; script externo cubierto por `script-src 'self'`.
- Accesibilidad: revisión estática realizada; pruebas reales pendientes.
- Navegador/end-to-end: pendiente.
- Correcciones funcionales preparadas en rama aislada: EMP-001, EMP-002, EMP-006, EMP-018, EMP-014 y EMP-015; también se mejora RETA (EMP-003). La validación rechaza además el capital SL vacío, deshabilita capital para autónomos y omite campos deshabilitados y la matriz internacional se actualiza si cambia la selección e incluye ruta específica para Canarias, Ceuta y Melilla.
- Aclaraciones editoriales y nuevos ajustes funcionales en rama aislada: EMP-007 a EMP-013 y EMP-016. La limitación EMP-017 se comunica en la interfaz; se retira la imagen remota del hero para reducir solicitudes a terceros, sin fingir soporte para otras formas jurídicas. Se han afinado las novedades del modelo 130 de 2027, la regla del 70 % al iniciar actividad, exclusiones de 347/390 y límites del modelo 131/método objetivo para 2026-2027, con fuentes AEAT y BOE.
- Pruebas lógicas de correcciones: ejecutadas con DOM simulado; pruebas de navegador pendientes.
- Correcciones en `main`/producción: ninguna.
- Despliegue: ninguno.

## Siguiente fase

Preparar un parche aislado y revisable para los defectos funcionales confirmados, empezando por capital social, entradas numéricas, internacionalización y duplicidad de tareas. Antes de integrar cambios, ejecutar pruebas reales de navegador y regresión. Las mejoras editoriales y las llamadas a la acción deben aplicarse sin modificar páginas compartidas ni activar pagos/formularios deshabilitados.
