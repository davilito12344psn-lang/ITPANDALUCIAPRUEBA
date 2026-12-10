# Informe de sexta fase — accesibilidad y comprobaciones estáticas

**Fecha:** 10/12/2026  
**Archivos revisados:** `empresa-desde-cero.html` y `styles.css` (solo lectura).  
**Tipo:** inspección estática; no sustituye pruebas con teclado, lector de pantalla o navegador.

## 1. Comprobaciones automáticas/estáticas

| Control | Resultado |
|---|---|
| IDs en página | 33 atributos `id`; sin duplicados. |
| Referencias locales | 13 referencias de archivos/rutas; todas localizadas en el árbol del repositorio en la primera inspección. |
| Enlaces externos con nueva pestaña | No se encontró ningún `target="_blank"` sin `rel="noopener"`. |
| Controles | Se identificaron los campos del simulador y configurador; sus campos aparecen dentro de etiquetas `label`. Los botones principales tienen texto visible o nombre accesible. |
| Resultado del configurador | Contenedor con `aria-live="polite"`. |
| Resultados del simulador | Contenedor con `aria-live="polite"`. |
| Foco visible | `styles.css` contiene reglas `:focus-visible` para enlaces, botones, campos y otros controles. |
| Móvil | Hay reglas responsive en la hoja global y en los estilos propios de la página. |
| Movimiento reducido | La hoja global contempla `prefers-reduced-motion: reduce`. |
| Política CSP | Los hashes SHA-256 de los dos scripts inline coinciden con los hashes declarados en la política CSP de la página. |

## 2. Observaciones que siguen pendientes de prueba real

- Contraste efectivo de cada combinación de color, especialmente textos secundarios, avisos y estados deshabilitados.
- Recorrido completo solo con teclado, orden de tabulación y retorno de foco.
- Lectura y anuncio correcto de los cambios de resultados por tecnologías de asistencia.
- Zoom al 200 % y 400 %, anchuras pequeñas y orientación horizontal.
- Impresión/guardar PDF del resultado del configurador.
- Errores de consola y red, carga de scripts y comportamiento real de autenticación.
- Verificación de que los datos del configurador no se transmiten al servidor mediante una captura de red.

## 3. Hallazgos

No se ha abierto un nuevo defecto crítico de accesibilidad en esta inspección estática. Los controles principales tienen etiquetas o texto visible, los contenedores de resultados anuncian cambios y existe soporte de foco visible y movimiento reducido.

Los puntos que requieren validación en navegador quedan como pruebas pendientes, no como defectos cerrados. No se debe declarar conformidad WCAG ni compatibilidad completa hasta ejecutar esas pruebas.

## 4. Conclusión

La estructura estática presenta buenas bases de accesibilidad y no muestra IDs duplicados ni enlaces externos inseguros en nueva pestaña. La auditoría de accesibilidad permanece parcialmente abierta por falta de ejecución real con navegador y tecnologías de asistencia.

No se ha modificado código ni se ha desplegado ningún cambio.
