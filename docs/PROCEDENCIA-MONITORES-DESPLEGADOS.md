# Investigación de procedencia de monitores desplegados sin fuente localizada

**Código:** MON-PROV-001  
**Fecha:** 10/12/2026  
**Estado:** fuente no localizada en el árbol de código examinado; procedencia de despliegue no acreditada.

## 1. Objetivo

Documentar la ausencia de fuente versionada para tres nombres de funciones Edge que aparecieron en la inspección previa de funciones desplegadas:
- `boe-modelo303-monitor`
- `official-tax-pages-monitor`
- `legal-normative-monitor`

El objetivo no es reconstruir ni sustituir el código a partir del nombre. Se necesita recuperar su origen antes de atribuirles motor, versión, dependencias o cambios.

## 2. Comprobación del repositorio

Se consultó el árbol recursivo actual de `main` en GitHub:
- Resultado: 220 rutas.
- `truncated=false`.
- Directorios Edge presentes: `admin-moderation`, `extract-premium-document`, `extranjeria-premium`, `itprf-site-assistant`, `legal-review-admin`, `map-premium-document-fields`, `notify-owner`, `owner-manage-member`, `premium-access`, calculadoras fiscales, lookup de vehículos y `site-activity`.
- No aparece ninguno de los tres nombres de monitores ni un directorio Edge correspondiente.
- No aparece migración que por nombre identifique su fuente, configuración o registro de despliegue.
- Las búsquedas de código por los tres identificadores exactos no devolvieron resultados. La búsqueda de código puede depender de indexación; se considera evidencia auxiliar, no prueba única.

Se revisaron además los documentos de monitorización existentes en el inventario:
- `.github/workflows/modelo303-check.yml` es un workflow del repositorio; no es la fuente de `boe-modelo303-monitor`.
- `normativa-calculadoras.js` es el indicador cliente de estado normativo; no demuestra la implementación de `legal-normative-monitor`.
- El workflow de alertas de páginas tributarias no acredita por sí solo la fuente de `official-tax-pages-monitor`.

## 3. Estado de procedencia

| Función desplegada referida | Fuente en main | Propietario funcional | Versión funcional | Estado |
|---|---|---|---|---|
| boe-modelo303-monitor | No localizada | Candidato MON-BOE-303 | Desconocida | SOURCE_PROVENANCE_PENDING |
| official-tax-pages-monitor | No localizada | Candidato MON-TAX-SOURCES | Desconocida | SOURCE_PROVENANCE_PENDING |
| legal-normative-monitor | No localizada | Candidato MON-LEGAL-NORM | Desconocida | SOURCE_PROVENANCE_PENDING |

La ausencia de una carpeta en el árbol no demuestra que la función esté actualmente desplegada ni que siga activa. Esa condición procede de la inspección previa de funciones desplegadas y no se ha vuelto a consultar en este paso.

## 4. Evidencia necesaria para recuperar procedencia

Para cada función, antes de modificarla, desactivarla o redeplegarla, se necesita:
1. Identificador exacto de proyecto y función en el panel/CLI de Supabase.
2. Código fuente íntegro recuperado del sistema que realizó el despliegue original o del artefacto de CI que lo produjo.
3. SHA del commit de origen, si existe, y hash del artefacto desplegado.
4. Fecha y actor del despliegue, configuración no secreta y versión de runtime.
5. Variables requeridas identificadas por nombre, sin revelar valores secretos.
6. Dependencias, tablas, RPC, cron, webhooks y permisos que utiliza.
7. Pruebas y registros de ejecución disponibles, con datos personales/secretos excluidos.
8. Comparación de fuente recuperada frente al comportamiento desplegado.

Si no puede recuperarse el origen, mantenerlo en cuarentena documental: no sobrescribir, borrar, renombrar ni asumir su lógica.

## 5. Atribución funcional propuesta cuando se recupere

- `boe-modelo303-monitor`: candidato `MON-BOE-303`, limitado a detectar/publicar cambios oficiales que afecten al Modelo 303. El cálculo del Modelo 303 sigue en `TAX-IVA-303`.
- `official-tax-pages-monitor`: candidato `MON-TAX-SOURCES`, monitor común de fuentes tributarias oficiales; una alerta puede afectar a varios motores, pero no incrementa sus versiones hasta que se acepte una modificación funcional en cada motor.
- `legal-normative-monitor`: candidato `MON-LEGAL-NORM`, vigilancia normativa jurídica general; no confundirlo con `normativa-calculadoras.js`, que solo presenta estado al usuario.

Estos propietarios son propuestas conceptuales, no verificación del contenido real de las funciones.

## 6. Criterio de exclusión del detector

Mientras la procedencia no esté acreditada:
- no se incluyen en el mapa de componentes versionables;
- no se generan sufijos .N;
- no se atribuyen commits ni se reconstruye historial ficticio;
- cualquier cambio que intente tocar estas funciones debe bloquear el proceso automático;
- no se crea código sustitutivo ni workflow nuevo.

## 7. Próximo paso seguro

Solicitar/recuperar la fuente original y su evidencia de despliegue desde el proyecto Supabase o pipeline propietario, sin modificar el entorno. Una vez recuperada, comparar, revisar seguridad, atribuir propietario y añadir pruebas antes de incorporarla al inventario versionable.

## 8. Límite

Esta comprobación se limita al repositorio GitHub y su árbol de código en `main`. No se ha consultado ni modificado el proyecto Supabase, el estado real de despliegue, cron jobs, secretos, funciones activas, tablas ni políticas.
