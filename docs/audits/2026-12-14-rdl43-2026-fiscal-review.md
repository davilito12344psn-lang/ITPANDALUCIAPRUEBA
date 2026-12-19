# Auditoría fiscal — 14-12-2026
## RDL 43/2026: IRPF pagos fraccionados y régimen anual de IVA

**Estado:** hallazgo jurídico confirmado; implementación de reglas pendiente de contraste con el código efectivo de `main`. Esta rama no modifica cálculos ni despliega.

### Fuente primaria y vigencia
- Real Decreto-ley 43/2026, de 24 de noviembre, BOE núm. 293, 25-11-2026, referencia BOE-A-2026-24701.
- Entrada en vigor general: 26-11-2026 (disposición final cuarta); cada medida conserva los efectos específicos indicados en su artículo.
- Texto oficial: https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24701
- Resumen oficial AEAT: https://sede.agenciatributaria.gob.es/Sede/irpf/novedades-impuesto/novedades-normativa-2026.html

### Hallazgos con impacto potencial en calculadoras
1. **Modelo 130 / pagos fraccionados — desde 01-01-2027.** Art. 2.Uno modifica el art. 101.11 LIRPF y establece porcentaje del 19% para las actividades en estimación directa no agrícolas, ganaderas, forestales ni pesqueras cuando la cifra neta de negocios del período de referencia sea inferior a 250.000 euros. Si las actividades comenzaron en ese período, el importe se anualiza. La norma contempla además una opción alternativa de cálculo para ciertos contribuyentes con cuota diferencial negativa y pagos fraccionados devueltos; no debe simplificarse como una regla universal del 19%.
2. **Exoneración Modelo 130 — desde 01-01-2027.** Art. 2.Cuatro modifica el art. 109.2 RIRPF: exoneración para actividades en estimación directa (excluidas agrícolas, ganaderas, forestales y pesqueras) si concurren conjuntamente cifra de negocios inferior a 85.000 euros y cuota diferencial negativa cuyo valor absoluto sea igual o superior a los pagos fraccionados del período de referencia. El período de referencia es el último cuyo plazo de declaración hubiera finalizado antes del primer plazo de pago fraccionado. Se conserva separadamente la exoneración profesional por retención mínima del 70% cuando proceda.
3. **Opción de cálculo y domiciliación — desde 01-01-2027.** Art. 2.Cinco añade art. 110.5 RIRPF: requisitos, opción censal, IBAN, cálculo trimestral equivalente al 25% de la base de rendimiento neto por el tipo medio estatal + autonómico del período de referencia, reducción del 60% para actividades con derecho a art. 68.4 LIRPF y puesta a disposición del importe por AEAT. La disposición transitoria 22 RIRPF permite optar para 2027 durante marzo de 2027. No confundir esta opción con la presentación ordinaria del Modelo 130.
4. **IRPF ejercicio 2026.** Art. 2.Dos añade DA 67 LIRPF: gastos de difícil justificación en estimación directa simplificada aumentan 5 puntos (10% general; 15% Ceuta), con máximo anual de 3.000 euros. Para módulos, la reducción general aumenta 5 puntos: 15% actividades agrícolas, ganaderas y forestales y 10% resto (15% Ceuta). Art. 2.Tres prorroga para 2026 y 2027 límites de módulos: 250.000 euros de rendimientos íntegros, 125.000 euros de operaciones con empresarios/profesionales y 250.000 euros de compras (con las exclusiones legales; actividad agrícola/ganadera/forestal tiene su límite específico).
5. **IVA — nueva funcionalidad potencial Modelo 303.** Art. 3 incorpora régimen voluntario de declaración anual para pequeños empresarios/personas físicas y entidades en atribución de rentas cuyos partícipes sean personas físicas, con volumen de operaciones del año anterior no superior a 85.000 euros: período anual, tres pagos a cuenta en abril/julio/octubre y autoliquidación anual. Efectos 01-01-2027 y régimen transitorio de opción en marzo de 2027. Debe revisarse elegibilidad, exclusiones, cálculo de pagos, censo y formularios antes de activar cualquier flujo.
6. **Modelos informativos y formulario 035.** Órdenes HAC/1309/2026 y HAC/1310/2026, publicadas 04-12-2026; AEAT confirma cambios en formulario 035/libros IVA y modelos 346, 198, 190, 187, 289 y 210. No se ha encontrado en esta revisión una calculadora del repositorio que deba cambiar su cálculo por ello; revisar si el proyecto genera o documenta dichos modelos.

### Matriz de impacto / plan de regresión
- `calculadora-130-server.js`, `calculadora-130.html`, Edge Function `premium-modelo130-calculate`: añadir pruebas de límites estrictos 84.999,99/85.000 y 249.999,99/250.000; anualización de inicio de actividad; período de referencia; condición conjunta de cuota diferencial y devolución íntegra de pagos; exclusión de actividades agrarias/ganaderas/forestales/pesqueras; conservación de regla profesional 70%; cálculo 19%; opción censal, tipo medio, 25% trimestral y reducción 60%; marzo 2027 como ventana transitoria. No codificar sin verificar campos y contrato reales.
- Calculadoras IRPF/módulos: casos de 2026 para 10%/15% y tope 3.000; módulos 15%/10% y límites prorrogados, con pruebas de frontera y territorio Ceuta separado.
- Modelo 303: especificación de elegibilidad del régimen anual, volumen 85.000, exclusiones, tres pagos a cuenta, inicio de actividad, ejercicio de opción y transición marzo 2027; mantener flujo trimestral para no elegibles.
- Informativas: pruebas de esquema/validación únicamente si el repositorio contiene generación o presentación de los modelos afectados.

### Bloqueos y cautelas
- El resumen legal identifica el cambio, pero antes de editar motor se debe revisar el contenido completo de `main`, la implementación vigente de Modelo 130/303 y sus tests. En esta ejecución el acceso de lectura al repositorio permitió verificar README y metadatos de PR existentes, pero no recuperar el árbol completo ni todos los ficheros de cálculo; por eso no se atribuye un error concreto al código actual.
- El art. 3 IVA exige lectura artículo por artículo de los requisitos/exclusiones y su desarrollo reglamentario y censal; no se habilita el régimen por mera cifra de facturación.
- Verificar convalidación parlamentaria, eventuales modificaciones/derogación y normativa de desarrollo antes de integrar.
- No se cambia ITP/AJD, ISD, Sociedades ni tipos autonómicos andaluces con base en este RDL: las medidas descritas son estatales y afectan a los módulos indicados.
- No fusionar ni desplegar. La rama contiene únicamente este expediente de auditoría jurídica y una especificación de pruebas, no una corrección ejecutable.

### Fuentes oficiales complementarias
- AEAT, cambios en Órdenes HAC/1309/2026 y HAC/1310/2026 (04-12-2026): https://sede.agenciatributaria.gob.es/Sede/todas-noticias/2026/diciembre/4/modificaciones-tributarias-introducidas-ordenes-hac13092026-hac13102026.html
- Junta de Andalucía, medidas fiscales aprobadas para 2026 (Ley 8/2025 arts. 40, 43.1.c, 44 y 50.1.c; DL 1/2026 modificado por DL 4/2026; DL 8/2026): https://www.juntadeandalucia.es/organismos/economiahaciendayfondoseuropeos/areas/tributos-juego/tributos/paginas/medidasfiscales2026.html
- Ley 8/2025, de 22 de diciembre, BOE-A-2026-945: https://www.boe.es/eli/es-an/l/2025/12/22/8

**Conclusión:** cambios oficiales confirmados y con fechas/condiciones suficientemente definidas para preparar tests; no se afirma que la versión actual del código falle hasta contrastar los motores completos.