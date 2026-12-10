# Protocolo de auditoría técnica, fiscal y funcional — Impuesto sobre Sociedades

- Proyecto: ITPRF Andalucía / ITPANDALUCIAPRUEBA
- Área: Impuesto sobre Sociedades (Modelo 200 y Modelo 202)
- Fecha de inicio: 10/12/2026
- Rama de trabajo: `audit/sociedades-prorrateo-periodos-20261210`
- Estado: protocolo aprobado para la auditoría; revisión en curso.
- Criterio: auditoría no destructiva, trazable y basada en normativa vigente para cada período impositivo.

## 1. Objetivo

Verificar que la información, formularios, interfaces, motores de cálculo, controles de acceso, integraciones y documentación del área de Sociedades sean coherentes entre sí y con la normativa tributaria española aplicable. La auditoría distinguirá expresamente entre errores, limitaciones declaradas, riesgos y elementos pendientes de evidencia.

## 2. Alcance

### 2.1 Modelo 200
- Página informativa `sociedades.html`.
- Simulador `calculadora-sociedades.html`.
- Cálculo gratuito `sociedades-gratis.js`.
- Interfaz Premium `calculadora-sociedades-premium.js`.
- Edge Function `supabase/functions/premium-sociedades-calculate/index.ts`.
- Configuración de despliegue y autenticación relacionada.
- Correspondencia de conceptos y casillas con el Modelo 200 del ejercicio aplicable.

### 2.2 Modelo 202
- Interfaz `calculadora-202.html`.
- Lógica gratuita/Premium `calculadora-202.js`.
- Edge Function `supabase/functions/premium-modelo202-calculate/index.ts`.
- Modalidades de los artículos 40.2 y 40.3 LIS, períodos 1/P, 2/P y 3/P, pagos previos, retenciones, bonificaciones y mínimo de grandes empresas.

### 2.3 Dependencias y seguridad
- Referencias a Supabase, variables públicas, endpoint y versión desplegada.
- Autenticación, autorización Premium y MFA para administradores.
- Validación de entradas, límites de tamaño, CORS, respuestas, manejo de errores y exposición de datos.
- Dependencias compartidas que puedan afectar a otras áreas.
- Integridad de los flujos de presentación, sin efectuar presentaciones reales.

## 3. Fuentes y jerarquía normativa

1. BOE: texto consolidado y disposiciones modificativas de la Ley 27/2014, de 27 de noviembre, del Impuesto sobre Sociedades (LIS), comprobando fecha de vigencia y disposiciones transitorias.
2. AEAT: manual práctico, instrucciones, diseños de registro, preguntas frecuentes y documentación de los Modelos 200, 202 y 222 del ejercicio concreto.
3. Normativa reglamentaria y contable aplicable, incluidas las reglas de desarrollo del Código de Comercio y el PGC.
4. Criterios administrativos y jurisprudencia cuando una cuestión interpretativa lo exija.

No se extrapolará automáticamente el manual de un ejercicio anterior al período revisado. Se anotará la fecha de consulta, versión normativa, artículo, disposición y enlace oficial. En caso de divergencia, se documentará y resolverá atendiendo a la norma vigente y sus reglas de entrada en vigor; el manual es una ayuda interpretativa, no sustituye al BOE.

## 4. Método de auditoría

### Fase A — Inventario y trazabilidad
- Identificar archivos, funciones, endpoints, formularios, referencias, dependencias y consumidores.
- Registrar rama, commit, SHA, versión declarada y versión desplegada cuando exista evidencia.
- Dibujar el flujo: formulario → validación cliente → autenticación → endpoint → cálculo → respuesta → presentación.
- No atribuir una versión desplegada a un archivo del repositorio sin cotejarla.

### Fase B — Auditoría normativa
- Crear una matriz por ejercicio y fecha de inicio del período impositivo.
- Revisar contribuyente, residencia, período, devengo, INCN individual y de grupo, tipo, base, ajustes, reservas, BIN, cuota, tributación mínima, deducciones, pagos a cuenta y obligaciones formales.
- Separar régimen común de regímenes especiales, consolidación, cooperativas, entidades parcialmente exentas, entidades patrimoniales, entidades de nueva creación, entidades de crédito y tributación foral.
- Comprobar umbrales, prorrateos por días, límites, redondeos, orden de aplicación y excepciones.
- No presentar un campo de entrada libre como validación jurídica del requisito.

### Fase C — Auditoría matemática
- Recalcular de forma independiente cada fórmula.
- Construir casos de prueba: valores cero, negativos permitidos, límites exactos, justo por debajo/encima de umbrales, períodos inferiores al año, cuotas insuficientes, importes superiores al límite, pagos previos y errores de formato.
- Verificar redondeo monetario a céntimos y evitar acumulación de errores de coma flotante.
- Contrastar casos con ejemplos y documentación AEAT del mismo ejercicio.
- Mantener fixtures y resultados esperados reproducibles.

### Fase D — Auditoría funcional
- Verificar campos obligatorios, etiquetas, unidades, valores por defecto, mensajes, accesibilidad, reinicio, impresión y diseño adaptable.
- Verificar que la interfaz envía todos los datos necesarios y representa exactamente la respuesta del servidor.
- Revisar estados de carga, doble envío, errores de red, sesión caducada y respuestas inesperadas.
- Comprobar que la página no anuncia como cálculo completo lo que solo es una estimación parcial.

### Fase E — Seguridad y privacidad
- Comprobar autorización en servidor; nunca confiar en ocultar elementos del DOM.
- Confirmar verificación de identidad, entitlement y MFA donde corresponda.
- Revisar validación de tipos, rangos, tamaño, origen, métodos y cabeceras.
- Comprobar ausencia de secretos en cliente, logs o respuestas y minimización de datos personales.
- No realizar pruebas destructivas, fuzzing de producción, cambios de credenciales, políticas, RLS o usuarios.

### Fase F — Pruebas de regresión y cierre
- Ejecutar pruebas unitarias, integración y regresión disponibles en entorno seguro.
- Verificar que las modificaciones aisladas no alteran otras calculadoras o módulos compartidos.
- Documentar resultado antes/después, evidencia, commit, prueba y riesgo residual.
- Emitir dictamen por componente: APTO, APTO CON LIMITACIONES, NO APTO o NO VERIFICADO.

## 5. Registro de incidencias

Cada incidencia tendrá:
- ID estable (SOC-XXX).
- Componente, archivo, función y líneas o fragmento verificable.
- Severidad: CRÍTICA, ALTA, MEDIA o BAJA.
- Tipo: normativa, cálculo, funcionalidad, seguridad, UX o documentación.
- Evidencia reproducible y norma aplicable.
- Impacto potencial y condiciones en que se produce.
- Corrección propuesta, pruebas necesarias y riesgo de regresión.
- Estado: DETECTADA, EN ANÁLISIS, CONFIRMADA, CORREGIDA, VALIDADA o DESCARTADA.

No se calificará como defecto confirmado una hipótesis que no se haya reproducido o contrastado.

## 6. Severidad

- CRÍTICA: exposición de datos, acceso indebido, cálculo que pueda provocar perjuicio fiscal grave generalizado o manipulación de datos.
- ALTA: cálculo fiscal materialmente incorrecto, regla legal omitida con impacto frecuente o control de acceso insuficiente.
- MEDIA: caso especial no cubierto, validación incompleta, discrepancia de interfaz o trazabilidad insuficiente.
- BAJA: presentación, claridad, documentación o mejora sin alteración material del resultado.

## 7. Reglas de cambio y protección

- Auditoría inicial de solo lectura.
- El trabajo se realiza en rama separada de `main`.
- No se modifica `main`, no se fusiona ni se despliega desde esta auditoría.
- No se modifica Supabase: esquema, datos, migraciones, funciones desplegadas, secretos, Auth, RLS, Storage, roles, permisos o configuración del proyecto.
- No se cambia titularidad, administración, usuarios ni asignaciones.
- No se altera ni renombra un motor antes de identificar sus consumidores y contratos.
- Toda corrección de código se propondrá en un PR aislado, con pruebas y explicación. La fusión y el despliegue quedan reservados al propietario.
- No se reutiliza una prueba de otro ejercicio como evidencia de corrección normativa del ejercicio actual.
- Si no puede verificarse el entorno desplegado, se declarará expresamente NO VERIFICADO.

## 8. Criterios de aceptación

El área solo podrá declararse APTO cuando:
1. Los tipos y reglas estén versionados por ejercicio/período.
2. Los cálculos pasen casos de prueba normales, límites y excepciones incluidas en el alcance.
3. Los supuestos no cubiertos se bloqueen o deriven de forma inequívoca a revisión.
4. La interfaz y el backend compartan un contrato completo y validado.
5. Los controles de acceso se verifiquen en servidor.
6. La documentación y los avisos al usuario describan fielmente las capacidades.
7. No existan incidencias críticas o altas abiertas.
8. Se haya verificado la versión desplegada o se identifique el límite de esa verificación.

## 9. Estado inicial

La primera inspección ha localizado los componentes principales del Modelo 200 y Modelo 202. Se ha iniciado una auditoría estática de los archivos de `main`. El inventario inicial y las incidencias preliminares se documentan en `docs/SOCIEDADES-AUDITORIA-INICIAL.md`. Ningún motor, dato, permiso o despliegue ha sido modificado por esta auditoría.

## 10. Referencias oficiales de partida

- LIS consolidada BOE (última actualización consultada 21/11/2026): https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328&p=20261121&tn=1
- AEAT, Manual práctico Sociedades 2025: https://sede.agenciatributaria.gob.es/static_files/Sede/Biblioteca/Manual/Practicos/Sociedades/Manual_Sociedades_2025.pdf
- AEAT, Modelo 202: https://sede.agenciatributaria.gob.es/Sede/impuesto-sobre-sociedades/pagos-fraccionados-impuesto-sociedades/modelo-202.html
- AEAT, modalidades de pago fraccionado: https://sede.agenciatributaria.gob.es/Sede/impuesto-sobre-sociedades/pagos-fraccionados-impuesto-sociedades/modalidades-pago-fraccionado.html
