# INFORME PRELIMINAR — AUDITORÍA ISD ANDALUCÍA

**Fecha:** 10/12/2026  
**Archivos examinados:** `sucesiones-donaciones.html`, `sucesiones-donaciones.js`, `supabase/functions/premium-isd-calculate/index.ts`.  
**Alcance:** revisión estática inicial; no equivale a auditoría completa ni a validación jurídica final.

## Hallazgos iniciales

### ISD-001 — Coeficiente multiplicador incompleto
**Severidad provisional: crítica.** El motor asigna coeficiente únicamente por grupo de parentesco (1; 1,5; 1,9) y no solicita ni calcula el patrimonio preexistente del adquirente. El coeficiente legal del ISD exige considerar grupo de parentesco y patrimonio preexistente conforme a las reglas aplicables. Debe revisarse con la normativa estatal/autonómica vigente y reconstruirse el cálculo con todos los tramos y límites que correspondan. Hasta entonces no debe presentarse el importe como cuota final.

### ISD-002 — Ajuar doméstico introducido como importe libre
**Severidad provisional: alta.** La interfaz pide una cifra manual de ajuar sin documentar el cálculo legal, presunciones, exclusiones ni prueba en contrario. El cálculo debe separar bienes incluidos/excluidos y permitir justificar el importe; no debe aceptar automáticamente cualquier cifra como fiscalmente correcta.

### ISD-003 — Campo «exenciones comunes» resta directamente de la masa hereditaria
**Severidad provisional: alta.** El campo `exemptions` se resta del caudal común antes de distribuirlo. Debe determinarse qué concepto jurídico representa; las reducciones y beneficios individuales no son, por regla general, una deducción global del caudal relicto. Cambiar etiqueta y tratamiento o eliminar el campo hasta definir su base legal.

### ISD-004 — Distribución de legados simplificada
**Severidad provisional: alta.** El motor resta un importe único de legados de la masa hereditaria y después aplica una participación individual. No distingue legatarios, herederos, cargas del legado, atribución de bienes ni el efecto de cada disposición testamentaria. Debe modelarse la distribución real antes de calcular cada adquisición individual.

### ISD-005 — Reducciones de sucesiones y donaciones especiales no calculadas
**Severidad: alta / limitación reconocida.** La página informa de vivienda habitual, discapacidad, empresa familiar, vivienda donada y otras reducciones, pero el cálculo ordinario no las aplica; en algunos casos se bloquea, en otros no existe captura suficiente para decidir. Debe mostrarse un bloqueo claro y coherente para todo supuesto especial, sin inducir a pensar que la guía activa el beneficio.

### ISD-006 — Requisitos de bonificación de donaciones codificados mediante casillas genéricas
**Severidad provisional: alta.** La lógica de formalización, donación en metálico, umbral de 5.000 €, plazo documental y justificación de fondos está resumida en booleanos y reglas simplificadas. Requiere contraste artículo por artículo con la redacción vigente para cada fecha de devengo y cada tipo de bien; no puede validarse solo por marcar casillas.

### ISD-007 — Validación de datos y trazabilidad insuficientes para una liquidación real
**Severidad: media-alta.** El formulario no recoge información suficiente para resolver competencia territorial, patrimonio preexistente, residencia del causante/donatario, naturaleza y localización de los bienes, titularidad, bienes gananciales, parentesco detallado y documentación probatoria. El backend replica parte de las validaciones, lo cual es positivo, pero sigue calculando sin esos datos esenciales.

### ISD-008 — Redondeo monetario con Number de JavaScript
**Severidad: media.** Se usa aritmética binaria y redondeo mediante `Math.round`. Para cálculos tributarios debe emplearse una estrategia decimal explícita, documentada y consistente entre cliente y servidor.

## Controles positivos observados
- La Edge Function exige sesión válida y verifica permisos Premium en servidor.
- La ruta de administración exige MFA AAL2.
- La petición limita tamaño, método y origen; las respuestas incluyen `no-store`.
- El motor bloquea discapacidad y donaciones anteriores en vez de simularlas silenciosamente.
- La interfaz advierte que se trata de una estimación y enumera varios supuestos fuera de alcance.

## Siguiente fase
1. Contrastar tarifa, coeficientes, reducciones, bonificaciones y reglas temporales con BOE/BOJA/ATRIAN.
2. Obtener casos de referencia y construir pruebas de frontera.
3. Diseñar el modelo de datos completo y separar cálculo de masa hereditaria y liquidación individual.
4. Corregir cliente y servidor en una rama de trabajo, con pruebas; no desplegar en producción hasta superar validación.
5. Emitir informe final con hallazgos cerrados y pendientes.

**Conclusión provisional:** el módulo tiene una estructura funcional inicial y controles técnicos positivos, pero el cálculo no debe considerarse listo para liquidaciones fiscales reales. Los hallazgos críticos y altos deben resolverse antes de publicitarlo como calculadora fiable.
