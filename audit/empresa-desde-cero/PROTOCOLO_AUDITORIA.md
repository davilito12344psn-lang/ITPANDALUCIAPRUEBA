# Protocolo de auditoría y control — Tu empresa desde 0

**Proyecto:** ITPRF Andalucía  
**Repositorio:** davilito12344psn-lang/ITPANDALUCIAPRUEBA  
**Rama de referencia:** main  
**Sección exclusiva:** `empresa-desde-cero.html` y los recursos que dependan directamente de ella.  
**Responsabilidad:** auditoría integral jurídico-fiscal, administrativa, funcional y técnica de esta sección.

## 1. Objeto y límites

Auditar desde cero la sección «Tu empresa desde 0», detectar errores, omisiones, contradicciones, cálculos incorrectos, enlaces rotos, problemas de accesibilidad, seguridad y privacidad, y proponer o ejecutar correcciones controladas.

Quedan expresamente fuera de alcance Extranjería, Agraria, IRPF/Modelo 100, IVA/Modelo 303 como área propia, Impuesto sobre Sociedades como área propia, Sucesiones y Donaciones, ITP y cualquier otra sección asignada a otro responsable. Solo se podrán mencionar sus obligaciones como dependencias informativas del itinerario de emprendimiento, sin modificar sus módulos.

## 2. Principios obligatorios

1. No romper funcionalidades existentes ni cambiar contratos, identificadores, rutas o integraciones compartidas sin necesidad demostrada.
2. No publicar ni desplegar cambios durante la auditoría.
3. No modificar archivos ajenos a esta sección salvo autorización expresa y justificación técnica imprescindible.
4. Antes de cada corrección, registrar el hallazgo, evidencia, riesgo, solución y archivos afectados.
5. Contrastar las afirmaciones legales con fuentes oficiales vigentes en la fecha de revisión: BOE, AEAT, Seguridad Social/Importass, CIRCE/PAE, Registro Mercantil Central, organismos autonómicos y ayuntamientos competentes.
6. Diferenciar obligación legal, trámite condicionado, recomendación y coste meramente estimativo.
7. No presentar estimaciones como tarifas oficiales ni ofrecer asesoramiento individual definitivo sin conocer todos los hechos.
8. No recopilar datos personales innecesarios. Los datos del configurador deben permanecer en el navegador salvo que exista una función de envío claramente informada y consentida.
9. Toda corrección deberá ser pequeña, trazable, reversible y probada.
10. No declarar una fase terminada si quedan pruebas pendientes o defectos críticos/altos sin resolver.

## 3. Inventario funcional

Auditar la página y todos sus recursos directamente dependientes:

- Hero, navegación, enlaces internos y externos.
- Comparativa autónomo, SLU y SL.
- Documentación inicial.
- Hoja de ruta y orden de trámites.
- Información sobre modelos fiscales.
- Seguridad Social, socios, administradores y contratación.
- Configurador de trámites: todos los campos, combinaciones y listas generadas.
- Simulador de costes: entradas, valores iniciales, sumas, exclusiones, cambios de forma jurídica y restablecimiento.
- Fuentes oficiales, avisos, enlaces Premium y llamadas a la acción.
- Integración con estilos y scripts compartidos, únicamente para detectar dependencias y regresiones.

## 4. Auditoría jurídica y administrativa

Comprobar, como mínimo:

### 4.1 Forma jurídica
- Empresario individual/autónomo, SLU y SL.
- Personalidad jurídica, responsabilidad y excepciones.
- Capital social mínimo y reglas especiales cuando sea inferior a 3.000 euros.
- Socios, aportaciones, administradores, objeto social, estatutos y denominación.
- Diferencias entre nombre comercial, denominación social y marca.
- Constitución presencial y vía CIRCE/PAE/DUE; límites y supuestos no compatibles.

### 4.2 Altas y registros
- Censo tributario y modelo 036, fecha y datos de alta, modificaciones y baja.
- Supresión del modelo 037 y comprobación de la situación normativa vigente.
- IAE: exenciones, obligaciones censales y modelo 840 cuando corresponda.
- NIF provisional y definitivo, escritura e inscripción registral.
- RETA y encuadramiento de socios/administradores según control efectivo, funciones y remuneración.
- Inscripción empresarial, CCC y obligaciones previas a contratar.
- Licencias municipales, declaración responsable, compatibilidad urbanística, obras y autorizaciones sectoriales.

### 4.3 Obligaciones fiscales
Verificar cada modelo por sujeto obligado, régimen, periodicidad, plazo, excepciones y operaciones:
- IVA: 303, 390 y 349.
- IRPF de empresarios individuales: 100, 130 y 131.
- Retenciones: 111/190 y 115/180.
- Operaciones con terceros: 347.
- Sociedades: 200 y 202.
- IAE y obligaciones censales.
- Libros, facturación, conservación documental y obligaciones contables.

No se afirmará que un modelo es obligatorio para todos. Se explicarán las condiciones y excepciones relevantes, con referencia a normativa y criterio oficial.

### 4.4 Contratación y actividad
- Alta previa de trabajadores, contratos y comunicación en plazo.
- Convenio colectivo, nóminas, cotizaciones y retenciones.
- Prevención de riesgos laborales, apertura del centro de trabajo y obligaciones aplicables. Comprobar la comunicación a la autoridad laboral: con carácter general, antes de abrir o dentro de los 30 días siguientes; revisar reglas especiales de construcción y procedimiento autonómico.
- Protección de consumidores, comercio electrónico, protección de datos, cookies y obligaciones sectoriales.
- Requisitos diferenciados para comercio, servicios, hostelería, alimentación, actividades agrarias y operaciones internacionales.

## 5. Auditoría del configurador

Probar sistemáticamente las combinaciones de:
- Autónomo, SLU y SL.
- Servicios, comercio, online, hostelería, agraria y otras actividades.
- Con y sin local.
- Con y sin trabajadores.
- Actividad regulada, no regulada y desconocida.
- Operaciones nacionales e internacionales.

Comprobar:
- Que cada respuesta añade las tareas pertinentes y no añade tareas incompatibles.
- Que no se omiten trámites esenciales.
- Que las etiquetas y explicaciones son correctas.
- Que el marcado de tareas, progreso e impresión funcionan.
- Que el resultado no se envía al servidor si la interfaz afirma que permanece local.
- Que el contenido generado no permite inyección HTML/JavaScript.
- Que teclado, móvil y tecnologías de asistencia pueden utilizarlo.

## 6. Auditoría del simulador de costes

Recalcular independientemente cada subtotal y probar:
- Autónomo frente a SL/SLU.
- Gastos iniciales incluidos y excluidos.
- Capital social separado de los gastos.
- Costes mensuales.
- Valores cero, decimales, campos vacíos, valores negativos, valores extremos y entradas no numéricas.
- Cambio repetido de forma jurídica.
- Restablecimiento de valores iniciales.

Comprobar que notaría, registro y denominación no se computan como gastos de autónomo; que el capital social no se suma como gasto; que las cantidades se muestran correctamente en euros y que las advertencias explican las exclusiones.

Los valores de ejemplo nunca se presentarán como precios oficiales o universales.

## 7. Auditoría técnica y de seguridad

- Errores de consola, excepciones y eventos duplicados.
- Selectores e identificadores inexistentes o duplicados.
- Dependencias, rutas, recursos y enlaces rotos.
- Compatibilidad móvil y escritorio.
- Accesibilidad: etiquetas, foco, contraste, teclado, mensajes de estado y estructura semántica.
- Política CSP: hashes de scripts inline, recursos permitidos y coherencia con el HTML.
- XSS, inyección en contenido generado, validación de entradas y uso de `innerHTML`.
- Enlaces externos: `target`, `rel` y destinos legítimos.
- Datos personales, almacenamiento, transmisión y consentimiento.
- No exponer claves, secretos ni credenciales.
- No alterar autenticación, Supabase, RLS o tablas compartidas desde esta tarea; cualquier dependencia de ese tipo se documentará y escalará.

## 8. Clasificación de hallazgos

- **Crítico:** riesgo de seguridad, exposición de datos, cálculo gravemente erróneo o instrucción que pueda causar incumplimiento importante.
- **Alto:** obligación legal sustancial omitida o incorrecta, flujo principal roto o cálculo relevante incorrecto.
- **Medio:** información incompleta, confusa, desactualizada o funcionalidad secundaria defectuosa.
- **Bajo:** estilo, accesibilidad menor, consistencia o mejora no bloqueante.

Cada hallazgo tendrá: identificador, archivo/línea o elemento, evidencia, explicación, impacto, prioridad, corrección propuesta, estado y prueba de cierre.

## 9. Flujo de trabajo y control de cambios

1. Congelar la referencia de trabajo: rama, commit y archivos examinados.
2. Inventariar los archivos y dependencias de la sección.
3. Elaborar matriz de requisitos y fuentes oficiales.
4. Auditar contenido jurídico y fiscal.
5. Auditar lógica del configurador y simulador.
6. Auditar seguridad, accesibilidad y compatibilidad.
7. Registrar hallazgos antes de corregir.
8. Corregir únicamente los archivos autorizados de la sección.
9. Revisar diferencias para confirmar que no se han modificado otras áreas.
10. Ejecutar pruebas de regresión y repetir los casos afectados.
11. Preparar informe final con defectos corregidos, pendientes, evidencias y riesgos residuales.

## 10. Criterios de aceptación

La sección solo podrá declararse auditada cuando:
- Todas las afirmaciones jurídicas sustanciales tengan fuente oficial y fecha de comprobación.
- Los modelos y trámites estén condicionados correctamente al supuesto aplicable.
- Las combinaciones del configurador hayan sido probadas.
- Los cálculos del simulador estén verificados con casos reproducibles.
- No existan defectos críticos o altos abiertos.
- Las funciones principales operen en móvil y escritorio.
- No haya cambios colaterales en otras secciones.
- Se entregue un informe final con pruebas y limitaciones.

## 11. Entregables

- Inventario de archivos y dependencias.
- Matriz jurídico-normativa y de fuentes.
- Registro priorizado de hallazgos.
- Tabla de pruebas del configurador.
- Tabla de pruebas y recálculo del simulador.
- Registro de cambios por archivo.
- Informe final de auditoría y riesgos pendientes.

## 12. Estado inicial

**Protocolo:** establecido.  
**Auditoría:** iniciada desde la página principal identificada.  
**Correcciones y despliegue:** no autorizados por este protocolo de forma automática; primero se documentan los hallazgos y se protege la versión existente.
