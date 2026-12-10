# Orden técnica de clasificación y normalización de motores

**Proyecto:** ITPRF Andalucía  
**Código de orden:** OT-ARCH-MOTORES-001  
**Fecha:** 10/12/2026  
**Estado:** emitida como estándar documental; ejecución técnica sujeta a responsables y revisión.  
**Documento rector:** `docs/INVENTARIO-MOTORES-VERSIONES.md`

## 1. Objetivo

Establecer una arquitectura mantenible en la que cada motor tenga una identidad estable, alcance exclusivo, responsable, contrato, versión trazable, cobertura normativa y pruebas propias. Evitar motores duplicados, reglas contradictorias y cambios que rompan integraciones.

## 2. Normas obligatorias

1. El código canónico del inventario es la identidad funcional del motor. No sustituye de inmediato al nombre técnico existente.
2. Los nombres actuales de archivos y Edge Functions se mantienen como alias hasta completar análisis de referencias y plan de migración.
3. La interfaz no calcula ni decide reglas tributarias; presenta datos y consume contratos.
4. La API autentica, autoriza, valida entradas y orquesta; no debe mantener una segunda copia de las fórmulas.
5. El núcleo de dominio contiene las reglas de cálculo y debe ser reutilizable por las experiencias gratuita y prémium cuando compartan alcance.
6. Las tablas normativas deben declarar territorio, ejercicio, fecha inicial/final de vigencia y fuente oficial.
7. No se asignará SemVer retroactivo. La primera versión se aprueba con evidencia.
8. No se modifican producción, secretos, permisos, datos ni despliegues como parte de esta orden documental.

## 3. Fichas obligatorias por motor

Cada responsable entregará una ficha con:

- Código canónico y nombre funcional.
- Responsable técnico y revisor funcional/jurídico.
- Archivos, Edge Functions, tablas y dependencias reales.
- Contrato de entrada/salida y catálogo de errores.
- Roles y permisos requeridos.
- Territorios, ejercicios y fechas de vigencia cubiertos.
- Fuentes oficiales con artículos/disposiciones concretas.
- Versión funcional, versión normativa, SHA de Git y versión/huella del despliegue.
- Matriz de pruebas y resultados CI.
- Riesgos, limitaciones y tareas pendientes.

## 4. Secuencia de ejecución priorizada

### Fase 0 — Conciliación de inventario y procedencia
**Prioridad: crítica**

- Conciliar las 23 Edge Functions activas con el repositorio y sus ramas.
- Reconstruir procedencia, fuente y responsable de `boe-modelo303-monitor`, `official-tax-pages-monitor` y `legal-normative-monitor`, cuyas fuentes no se localizaron en las rutas esperadas de `main`.
- Registrar commit, hash del artefacto desplegado y fecha de cada comprobación.
- No sobrescribir ni eliminar funciones remotas sin procedencia acreditada.

**Aceptación:** inventario de 23/23 con correspondencia fuente-despliegue o excepción explicada y responsable del seguimiento.

### Fase 1 — Motores tributarios principales
**Prioridad: alta**

Orden de fichas y contratos:

1. `TAX-ITP-VEH` — ITP vehículos.
2. `TAX-ITP-HOU` — ITP vivienda.
3. `TAX-IRPF-100` — IRPF anual / Modelo 100.
4. `TAX-IVA-303` — IVA / Modelo 303.
5. `TAX-IVA-SIM` — IVA simplificado / módulos.
6. `TAX-IRPF-130` — pagos fraccionados / Modelo 130.
7. `TAX-IS-200` — Impuesto sobre Sociedades / Modelo 200.
8. `TAX-IS-202` — pagos fraccionados / Modelo 202.
9. `TAX-ISD` — Sucesiones y Donaciones.

**Aceptación:** ficha completa por motor, núcleo de dominio identificado, contrato documentado, cobertura normativa declarada y pruebas de regresión reproducibles.

### Fase 2 — Extranjería y servicios jurídicos
**Prioridad: alta**

- `LEGAL-IMM`: separar procedimientos, requisitos, documentos, preguntas, citas normativas y fechas de vigencia.
- `LEGAL-NORM`: mantener fuentes, alertas, historial y trazabilidad de cambios normativos.
- `LEGAL-REVIEW`: definir qué revisa, qué evidencia produce y qué requiere aprobación humana.

**Aceptación:** ningún procedimiento se presenta como validado si sus requisitos, artículos y documentos no han sido revisados con fuentes oficiales vigentes.

### Fase 3 — Servicios transversales
**Prioridad: media**

- `PLAT-AUTH`: identidad, roles, permisos y MFA.
- `PLAT-DOC`: carga, extracción y mapeo documental.
- `PLAT-AI`: asistente general y límites de acceso a motores.
- `PLAT-AUDIT`: eventos y trazabilidad.
- `PLAT-NOTIFY`: notificaciones.
- `PLAT-ADMIN`: administración y moderación.
- `PLAT-VEH-DATA`: consultas de datos de vehículos.

**Aceptación:** los servicios transversales no duplican reglas de dominio y tienen controles de autorización, registros y pruebas negativas.

### Fase 4 — Versionado y normalización de nombres
**Prioridad: posterior a fases 0–3**

- Proponer primera versión SemVer por motor.
- Normalizar nombres de archivos, contratos y funciones nuevas.
- Elaborar mapa de alias y consumidores existentes.
- Preparar migración compatible y reversión.
- Ejecutar pruebas de contrato y regresión antes de retirar alias.

**Aceptación:** ningún consumidor existente se rompe; la migración tiene evidencia de pruebas, revisión y plan de reversión.

## 5. Matriz de pruebas mínima común

Todo motor de cálculo deberá incluir, según su dominio:

- Caso ordinario representativo.
- Valores mínimos y máximos admitidos.
- Límites exactos y cambios de tramo.
- Fecha anterior, fecha exacta y fecha posterior a un cambio normativo.
- Territorio aplicable y territorio no aplicable.
- Datos ausentes, formato incorrecto y valores fuera de rango.
- Redondeo, precisión decimal y acumulación de importes.
- Coherencia entre vista gratuita, prémium y cálculo de servidor.
- Autorización: sin sesión, sesión inválida, usuario sin permiso y usuario autorizado.
- Regresión de casos previamente aprobados.

Para procedimientos jurídicos se sustituirán los casos monetarios por escenarios de requisitos, excepciones, documentación, plazos, vigencia y compatibilidad de situaciones.

## 6. Reglas de coordinación entre responsables

- Cada motor tiene un responsable principal; los servicios compartidos tienen propietario propio.
- Un responsable no cambia contratos ni lógica de otro motor sin revisión del propietario.
- Los cambios transversales requieren análisis de impacto y aprobación de los responsables afectados.
- Las dependencias se declaran explícitamente; se prohíben dependencias circulares.
- Las decisiones normativas se documentan con fuente oficial y fecha de consulta.
- Los bloqueos se describen con evidencia, impacto y siguiente acción concreta; no se deja una tarea detenida por falta de un dato no esencial.
- No se comunica “terminado”, “perfecto” o “validado” sin cumplir criterios de aceptación.

## 7. Entrega de cada fase

El responsable presentará:

1. Resumen de alcance completado.
2. Lista de archivos y funciones implicadas.
3. Ficha del motor actualizada.
4. Contratos y dependencias.
5. Fuentes normativas.
6. Pruebas ejecutadas y resultados reales.
7. SHA del commit y estado de revisión.
8. Riesgos y tareas restantes.

## 8. Límites y autorización

Esta orden fija el estándar de clasificación, documentación y revisión. No constituye autorización para desplegar, modificar datos de producción, cambiar permisos, rotar secretos, borrar funciones, renombrar rutas públicas ni fusionar ramas. Esos cambios requieren autorización expresa y un plan de impacto.

**Criterio final:** un motor está ordenado cuando tiene identidad, propietario, alcance, contrato, fuentes, pruebas y versión trazables; no basta con que tenga un archivo o una función desplegada.
