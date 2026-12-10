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
- Hallazgos registrados: EMP-001 a EMP-003 y EMP-006 a EMP-040 (38 hallazgos únicos; EMP-004/005 fueron consolidaciones técnicas, no hallazgos adicionales).
- Pruebas lógicas: 432 combinaciones del configurador ejecutadas sin excepciones.
- Simulador: sumas base verificadas; defectos de validación confirmados.
- CSP: hashes inline recalculados y sincronizados; script externo cubierto por `script-src 'self'`.
- Accesibilidad: revisión estática realizada; pruebas reales pendientes.
- Navegador/end-to-end: pendiente.
- Correcciones funcionales y de precisión preparadas en rama aislada: EMP-001/006 (simulador), EMP-002/018 (matriz internacional y duplicidad), EMP-003 (RETA), EMP-014/015 (llamadas a la acción), EMP-019 (campos no aplicables), EMP-020/023 (apertura del centro e inscripción empresarial), EMP-024 (comunicación contractual), EMP-025 (desistimiento online), EMP-026 (consentimiento de cookies), EMP-028 (navegación accesible), EMP-029 (accesibilidad de comercio electrónico), EMP-030 (contraste visual), EMP-031 (foco visible), EMP-021 (excepciones fiscales), EMP-022 (recurso remoto) y EMP-032 (precisión IAE/036/840, plazo 347 y reglas de reserva/responsabilidad de SL con capital inferior a 3.000 €) y EMP-033 (Ley 2/2026 de Gestión Ambiental de Andalucía: nueva licencia ambiental municipal) y EMP-034 (registros sanitarios alimentarios y formación de manipuladores), EMP-035 (REAFA/REGA/ROPO y cuaderno de explotación) y EMP-036 (estructura HTML defectuosa en fuentes) y EMP-037 (garantías legales y sistema Hoj@ de reclamaciones en Andalucía) y EMP-038 (información legal y contratación electrónica LSSI) y EMP-039 (precios, precio por unidad de medida y facturación en comercio) y EMP-040 (precio anterior y condiciones de rebajas/promociones). La matriz internacional se actualiza al cambiar la selección e incluye Canarias, Ceuta y Melilla.
- Aclaraciones editoriales y nuevos ajustes funcionales en rama aislada: EMP-007 a EMP-013, EMP-016, EMP-032, EMP-033 y EMP-034. La limitación EMP-017 se comunica en la interfaz; se retira la imagen remota del hero para reducir solicitudes a terceros, sin fingir soporte para otras formas jurídicas. Se han afinado las novedades del modelo 130 de 2027, la regla del 70 % al iniciar actividad, exclusiones de 347/390 y límites del modelo 131/método objetivo para 2026-2027, con fuentes AEAT y BOE.
- Pruebas lógicas de correcciones: ejecutadas con DOM simulado; pruebas de navegador pendientes.
- Correcciones en `main`/producción: ninguna.
- Dependencia externa alta EMP-027: política de privacidad y cookies globales incompletas mientras el formulario de contacto ya envía consultas; requiere auditoría global urgente.
- Despliegue: ninguno.

## Siguiente fase

1. Completar revisión jurídica de obligaciones locales y sectoriales según actividad y municipio, incluida la aplicación concreta de la Ley 2/2026 y su anexo I, y obligaciones por modalidad de venta, sin convertir la guía general en asesoramiento específico.
2. Ejecutar pruebas en navegador real: consola/red, teclado, lector de pantalla, móvil, zoom, impresión, validaciones y siete rutas internacionales.
3. Revisar visualmente el diff y repetir regresión de scripts/CSP/IDs/enlaces tras los últimos cambios.
4. Auditar globalmente la dependencia EMP-027 (privacidad/cookies y formulario de contacto) fuera de este alcance, antes de activar nuevas funciones de recogida de datos.
5. Mantener PR #57 en borrador, sin fusionar ni desplegar hasta autorización expresa.
