# MATRIZ DE CONTRATOS DE ENTRADA Y SALIDA ENTRE UI Y EDGE FUNCTIONS

**Código:** ARCH-CONTRACT-001  
**Ámbito:** Plataforma ITPRF Andalucía  
**Referencia:** revisión estática de fuentes en `main`, 10-12-2026  
**Estado:** auditoría documental; sin pruebas dinámicas ni cambios de código  
**Relación:** inventario de motores, fichas técnicas, matriz de dependencias y protocolo STAGING.

## 1. Objetivo y alcance

Documentar cómo las interfaces construyen las peticiones a las Edge Functions y cómo estas validan y responden. El objetivo es detectar contratos divergentes antes de cambiar código.

La revisión se ha centrado en los clientes y funciones principales disponibles en las rutas indicadas. No constituye un análisis exhaustivo de todos los archivos ni certifica que el código remoto desplegado coincida con `main`.

Los SHA de cada archivo son identificadores de blob observados durante la inspección; deben volver a comprobarse antes de cualquier intervención.

## 2. Reglas de compatibilidad

1. La UI y la Edge Function son un único contrato: cualquier cambio debe revisar ambos lados y todos sus consumidores.
2. No renombrar campos ni cambiar tipos/códigos HTTP sin migración compatible.
3. Los campos opcionales deben tener valores por defecto explícitos y coherentes en ambos lados.
4. Los campos obligatorios de una regla de negocio deben enviarse siempre o la interfaz debe impedir seleccionar ese supuesto.
5. La UI no debe interpretar un resultado parcial como cálculo completo.
6. La respuesta debe incluir un estado discriminante estable (`calculated`, `unsupported`, etc.) y campos que el cliente realmente consume.
7. La prueba de contrato debe cubrir petición válida, omisión de campo, tipo incorrecto, valor límite y respuesta de error.
8. No se modifica ningún motor hasta cerrar la matriz de consumidores, pruebas y rollback.

## 3. Inventario resumido de contratos

| Motor | Cliente principal | Edge Function | Patrón de petición | Respuesta consumida por UI |
|---|---|---|---|---|
| TAX-IVA-303 | `calculadora-303-server.js` | `premium-modelo303-calculate` | JSON POST, modo `general`, régimen, periodo, bases/cuotas, ajustes y flags | `status`, desglose por tipos, totales, saldo y resultado |
| TAX-IVA-SIM / TAX-IRPF-131 | `calculadora-modulos-server.js` | `premium-modulos-calculate` | JSON POST con discriminador `mode`: `m131`, `s303`, `annual` | Respuesta distinta por modo; no intercambiar esquemas |
| TAX-IRPF-130 | `calculadora-130-server.js` | `premium-modelo130-calculate` | JSON POST con ejercicio, trimestre, actividad, método, ingresos/gastos, retenciones y pagos | `calculated`, `exempt`, `requirements_not_met`, `aeat_option` |
| TAX-IRPF-100 | `irpf-modelo100-server.js` | `premium-irpf-calculate` | JSON POST con ejercicio, comunidad, situación, edad, rentas y circunstancias | `calculated` o `unsupported`; resultado acotado al supuesto soportado |
| TAX-IS-202 | Cliente Modelo 202 (UI integrada) | `premium-modelo202-calculate` | JSON POST; modo obligatorio `40.3`, periodo y magnitudes del art. 40.3 LIS | `calculated`, base, tipo, pagos y cuota |
| TAX-IS-200 | `calculadora-sociedades-premium.js` | `premium-sociedades-calculate` | JSON POST con resultado contable, ajustes, reservas, BIN, cuota y datos entidad | `calculated`, base, cuota, liquidación, saldo y desglose |
| TAX-ISD | `sucesiones-donaciones.js` | `premium-isd-calculate` | Cliente/servidor; requiere auditoría completa de mapeo | Modelo, base, reducciones, cuota y nota de alcance |
| TAX-ITP-VEH | `calculadora-premium.js` | `premium-itp-calculate` y consulta de catálogo | JSON POST con operación, territorio, vehículo, fechas y valores | Estado, tipo, cuota, fundamento, avisos y selección verificada |
| TAX-ITP-HOU | `calculadora-itp-viviendas-server.js` | `premium-itp-housing-calculate` | JSON POST extenso con base, fecha de devengo, territorio y circunstancias autonómicas | Resultado, tipo, beneficio, motivo, fundamento y avisos |

## 4. Hallazgo confirmado: Modelo 303 omite `jointTerritory`

<badge color="warning">Incompatibilidad de contrato detectada</badge>

### Evidencia

- Cliente: `calculadora-303-server.js`, SHA `30bd9ae92fd2461162d698ceef60c095b6b89f27`.
- Edge Function: `supabase/functions/premium-modelo303-calculate/index.ts`, SHA `58c23931c2218fb4b6866ae7efeb3223d7b2f610`.

El cliente:
- Tiene un control `jointTerritory` al que añade listener para invalidar el resultado cuando cambia.
- Envía `territoryPercent` en la petición.
- En el objeto JSON de la petición revisado no envía `jointTerritory`.

La Edge Function:
- Lee `const jointTerritory = flag(x.jointTerritory)`.
- Rechaza expresamente cuando `territoryPercent < 100 && !jointTerritory`.
- Devuelve un error de validación si el porcentaje de territorio común es inferior al 100 % y no se confirma la tributación conjunta con Hacienda Foral.

### Impacto

Cuando el usuario selecciona tributación conjunta y un porcentaje de territorio común inferior al 100 %, el servidor no recibe el flag de confirmación. Por tanto, rechaza la petición aunque la interfaz haya recogido esa selección. El caso ordinario de territorio común al 100 % no queda afectado por esta condición.

**Clasificación provisional:** P2 funcional, con bloqueo de un supuesto territorial. No se observa aquí un cálculo erróneo silencioso: la función rechaza el supuesto.

### Acción recomendada (no ejecutada)

1. Confirmar con el responsable funcional que el control de UI representa exactamente la condición que exige el servidor.
2. Añadir el booleano al payload con nombre idéntico al servidor.
3. Añadir prueba de contrato: 100 % territorio común; porcentaje inferior con flag true; porcentaje inferior con flag false; porcentaje cero.
4. Verificar respuesta y desglose de casillas en STAGING.
5. Mantener compatibilidad con clientes anteriores si existen otros consumidores.
6. No desplegar hasta superar regresión completa del Modelo 303.

No se ha modificado el código.

## 5. Contratos por motor: entradas y salidas relevantes

### 5.1 TAX-IVA-303

**Entrada observada del cliente**
- Discriminador: `mode: "general"`.
- Régimen, rectificativa, inactividad, ejercicio y periodo.
- Bases/cuotas de operaciones interiores, intracomunitarias, inversión del sujeto pasivo, recargo de equivalencia.
- Cuotas soportadas, bienes de inversión, importaciones, correcciones, compensaciones y regularizaciones.
- `territoryPercent`, `fuelAdvance` y sus flags de elegibilidad.

**Validación del servidor**
- Solo acepta régimen general en este endpoint; remite módulos/REDA a sus apartados.
- Rechaza rectificativas.
- Valida ejercicio y periodo.
- Valida porcentaje territorial y requiere `jointTerritory` para porcentaje inferior al 100 %.
- Valida elegibilidad declarada para determinadas casillas.

**Salida**
- Cliente consume `status`, `output21`, `output10`, `output4`, `output165`, `output153`, recargos, cuotas deducibles, totales, arrastres y resultado.
- Los estados distintos de `calculated` se muestran como supuesto no resuelto.

**Pruebas prioritarias**
- Contrato de `jointTerritory`.
- Todas las claves del payload frente a los campos leídos por Edge.
- Regímenes no soportados y rectificativas.
- Flags de elegibilidad y valores omitidos.
- Coincidencia de casillas y totales con el modelo oficial del ejercicio.

### 5.2 TAX-IVA-SIM / TAX-IRPF-131

**Entrada observada**
- Un endpoint comparte tres contratos discriminados por `mode`: `m131`, `s303`, `annual`.
- `m131`: ejercicio, trimestre, actividad, unidades/rendimiento, porcentaje, retenciones, minoraciones y pagos previos.
- `s303`: periodo, cuota anual, porcentaje, IVA soportado, pagos a cuenta, mínimo y ajustes.
- `annual`: ejercicio, actividad, rendimiento previo, amortización, índice, gasóleo y fertilizantes.

**Salida**
- `m131`: base, tipo, pago, retenciones, minoraciones, pagos previos, importe y obligación.
- `s303`: importe y mensaje.
- `annual`: rendimiento, minoraciones, amortización, índice y reducción.

**Riesgo de contrato**
El endpoint concentra tres motores de naturaleza distinta. Mantener discriminadores, esquemas y pruebas separados. Un cambio en un modo no debe alterar los otros dos. Verificar que la UI no interpreta el resultado de un modo usando las claves de otro.

### 5.3 TAX-IRPF-130

**Entrada observada**
- Cliente envía `year`, `quarter`, `activity`, `method`, ingresos, gastos, pagos, retenciones, acumulados, datos territoriales y flags de opción.
- HTML inspeccionado define `activity=direct` o `agri`, y `method=simplified` o `normal`.
- La Edge valida actividad `direct/agri` y método `simplified/normal`: coincidencia de enumeraciones observada.

**Salida**
- El cliente distingue `exempt`, `requirements_not_met`, `aeat_option` y `calculated`.
- En cálculo ordinario consume `amount`, `gross`, `net`, `rate`, `difficult`, `installment`, `withheld`, reducciones y pagos previos.

**Pruebas prioritarias**
- Contratos de estados alternativos.
- Ejercicio y trimestre límites.
- Coherencia de flags y campos opcionales.
- No presentar simulación como presentación de AEAT.

### 5.4 TAX-IRPF-100

**Entrada observada**
- Ejercicio, comunidad autónoma, situación de declaración, edad, descendientes, discapacidad, salario, especie, Seguridad Social, retenciones y otras rentas/deducciones.

**Salida**
- `unsupported` cuando el supuesto excede el alcance declarado.
- `calculated` con desglose de cuota estatal/autonómica y saldo para el caso soportado.

**Pruebas prioritarias**
- No confundir resultado parcial con Modelo 100 completo.
- Confirmar que todas las comunidades disponibles en UI están admitidas por servidor y que las no verificadas se bloquean.
- Validar que la UI presenta el mensaje de alcance y no oculta exclusiones.
- Comparar claves y tipos de todas las magnitudes numéricas.

### 5.5 TAX-IS-202

**Entrada observada**
- El endpoint exige `mode="40.3"`.
- Exige periodo 1/P, 2/P o 3/P.
- Rechaza tributación foral conjunta, periodos no naturales y supuestos especiales.
- Para INCN inferior a 6 millones exige que se indique opción válida por 40.3.

**Salida**
- `status`, `mode`, `period`, magnitudes de base, tipo, pagos, retenciones, mínimo y cuota.

**Pruebas prioritarias**
- Verificar que UI solo permite el modo admitido o comunica claramente la exclusión.
- Comprobar envío de `opted403`, `foral`, `noncalendar` y `special`.
- Rechazo de modalidades ajenas y periodos no soportados.

### 5.6 TAX-IS-200

**Entrada observada**
- La UI envía resultado contable, aumentos/disminuciones, no deducibles, amortizaciones, reservas, BIN, créditos, retenciones, pagos, INCN, meses, régimen y tipo.

**Observación**
- El servidor también lee `entityNif`; el objeto de petición inspeccionado no lo envía. La UI conserva el NIF localmente para mostrarlo en pantalla. Debe confirmarse si el campo del servidor es opcional, informativo o necesario para algún control. No se clasifica como defecto hasta revisar su uso completo.

**Salida**
- La UI consume base previa, base imponible, cuota íntegra, cuota líquida, saldo, desglose de ajustes y nota.

**Pruebas prioritarias**
- Todos los campos de salida que la UI presenta.
- Campos opcionales y datos identificativos.
- Regímenes y tipos admitidos.
- Conciliación de importes y separación del Modelo 202.

### 5.7 TAX-ITP-HOU

**Entrada observada**
- Payload amplio: base y cuota/participación, valor declarado, precio, valor de mercado, uso, perfil, fecha de devengo, comunidad/provincia/municipio, superficie y circunstancias personales/autonómicas.
- La fecha `date` sí aparece al final del JSON del cliente.
- El servidor valida formato y fecha de devengo; además aplica reglas territoriales y fechas de vigencia.

**Riesgo de contrato**
El gran número de campos aumenta el riesgo de omisiones y divergencias por comunidad autónoma. La matriz automatizada debe comparar todos los nombres de propiedades del cliente con los campos leídos por el servidor, incluidos los nuevos campos que el servidor admita pero el cliente aún no exponga.

**Pruebas prioritarias**
- Fecha de devengo obligatoria y límites temporales.
- Cada flag autonómico con valor true/false y prueba negativa de requisitos.
- Participación del comprador y valores económicos.
- Campos desconocidos, omitidos y tipos erróneos.
- Regresión territorial sin alterar otros territorios.

### 5.8 TAX-ITP-VEH

**Entrada observada**
- Fecha de compra y matriculación, vendedor, operación, territorio, clase de vehículo, adquirente, datos técnicos, valores declarados y selección de tabla BOE.
- El servidor vuelve a validar el identificador de selección y consulta la fila de tabla por su ID; no debe confiar en el valor fiscal enviado por cliente.

**Salida**
- Resultado, tipo, cuota, jurisdicción, fundamento, fuente, exenciones provisionales y avisos.

**Pruebas prioritarias**
- Manipulación del ID de tabla y del valor fiscal.
- Vehículo inexistente, selección caducada y características fuera de catálogo.
- Coherencia entre consulta de catálogo y cálculo.
- No exponer claves de servicio en cliente.

### 5.9 TAX-ISD

La UI y el servidor tienen lógica tributaria parcialmente duplicada según fichas previas. Antes de declarar contrato cerrado:
- Extraer objeto de petición completo de cada operación.
- Comparar enumeraciones, fechas, territorio y circunstancias.
- Comparar respuesta del cliente con la del servidor.
- Identificar reglas duplicadas y decidir fuente de verdad.
- Añadir pruebas de paridad con casos patrón.
- No eliminar lógica duplicada hasta que consumidores y regresión estén inventariados.

## 6. Matriz de pruebas de contrato obligatorias

| ID | Prueba | Criterio |
|---|---|---|
| CONTRACT-01 | Payload válido mínimo | Respuesta con estado y esquema esperado |
| CONTRACT-02 | Payload válido completo | Todos los campos se procesan y reflejan |
| CONTRACT-03 | Campo obligatorio omitido | Error controlado o default documentado |
| CONTRACT-04 | Campo opcional omitido | Default estable, no NaN ni comportamiento accidental |
| CONTRACT-05 | Campo con tipo incorrecto | 400 controlado |
| CONTRACT-06 | Enumeración desconocida | Rechazo explícito |
| CONTRACT-07 | Valor fuera de rango | Rechazo explícito |
| CONTRACT-08 | Campo enviado por UI no leído por Edge | Detectar campo muerto o contrato obsoleto |
| CONTRACT-09 | Campo leído por Edge no enviado por UI | Confirmar opcionalidad o defecto |
| CONTRACT-10 | Respuesta sin campo esperado por UI | Error de contrato, no resultado ficticio |
| CONTRACT-11 | Estado alternativo (`unsupported`, `exempt`) | UI lo muestra sin tratarlo como cálculo definitivo |
| CONTRACT-12 | Error 401/403/413/500 | UI mantiene mensaje correcto y no filtra detalles |
| CONTRACT-13 | Precisión y redondeo | Mismos importes en UI y servidor |
| CONTRACT-14 | Contrato anterior y nuevo durante migración | Consumidores anteriores no se rompen |

## 7. Prioridad de remediación

1. **P0:** cualquier campo que permita saltar autorización, alterar identidad, leer datos de terceros o producir cálculo silenciosamente incorrecto.
2. **P1:** diferencias que afectan a bases, tipos, fecha de devengo, territorio, deducciones o cuota final.
3. **P2:** supuesto soportado por servidor que la UI no transmite, generando rechazo o imposibilidad de uso; incluye `jointTerritory` en Modelo 303.
4. **P3:** campos informativos no usados o etiquetas de presentación sin efecto fiscal.

## 8. Condiciones antes de corregir

- Reproducir el hallazgo en entorno aislado con petición sintética.
- Confirmar el comportamiento esperado con el responsable funcional.
- Identificar todos los consumidores de la función.
- Añadir test de contrato que falle antes del arreglo y pase después.
- Corregir UI y servidor coordinadamente si corresponde.
- Ejecutar regresión de casos normales, límites y negativos.
- Revisar impacto en versiones desplegadas y estrategia de compatibilidad.
- Documentar rollback.
- No fusionar ni desplegar sin aprobación expresa.

## 9. Estado de esta auditoría

- Contratos principales: inventariados a nivel estático.
- Incompatibilidad confirmada en Modelo 303: `jointTerritory` no se envía en el payload aunque el servidor lo exige para territorio común inferior al 100 %.
- Modelo 130: enumeraciones de actividad y método comparadas; coincidencia observada.
- Modelo 202: modo `40.3` y restricciones documentadas.
- ITP vivienda: la fecha de devengo sí se envía; se mantiene riesgo de complejidad por gran número de campos.
- Sociedades: `entityNif` leído por el servidor pero no enviado en el payload inspeccionado; opcionalidad pendiente de confirmar.
- Pruebas dinámicas: **NOT RUN**.
- Cambios de código, base de datos, permisos y despliegues: **ninguno**.

Esta matriz es un resultado de revisión estática y no una certificación funcional, fiscal o de seguridad.
