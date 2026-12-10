# PROTOCOLO CANTABRIA — ITPRF ANDALUCÍA
**Versión:** 1.0 · **Fecha de elaboración:** 10/12/2026  
**Ámbito:** incorporación de Cantabria al simulador Premium y a las calculadoras fiscales del proyecto.

## 1. Mandato y límites
- Replicar la arquitectura funcional, trazabilidad normativa, controles y criterios de calidad del desarrollo de Andalucía, sin copiar sus tipos, reducciones, formularios ni reglas territoriales.
- Mantener la coordinación centralizada en el coordinador ya existente. No crear coordinadores, responsables ni roles nuevos. El ejecutor de Cantabria documenta avances, bloqueos y decisiones para el coordinador; no modifica el alcance de otras comunidades.
- Priorizar investigación, codificación, pruebas automatizables y documentación. Las gestiones manuales, validaciones que exijan certificado/identidad y comprobaciones humanas se dejan para el último bloque, pero se anotan desde el principio.
- No declarar una comunidad terminada ni activar cálculos fiscales no verificados. No publicar ni desplegar cambios de producción sin la secuencia de validación y autorización que ya rija en el proyecto.
- Toda regla debe estar vinculada a norma, artículo, fecha de vigencia, supuesto y prueba. Si hay duda o conflicto entre fuentes, bloquear esa regla y elevarla al coordinador.

## 2. Alcance funcional
### 2.1 ITP de vivienda usada
- Determinar primero la competencia territorial: localización del inmueble, naturaleza urbana/rústica, tipo de transmisión y reglas estatales de conexión.
- Capturar fecha de devengo, valor de referencia catastral a fecha de devengo (cuando proceda), precio/contraprestación, cargas asumidas, porcentaje adquirido, pleno dominio/usufructo/nuda propiedad, vivienda habitual o no, y circunstancias personales que condicionen beneficios.
- Aplicar la base imponible y reglas de comprobación de valores de la normativa estatal vigente; no sustituir automáticamente valor de referencia por precio ni al contrario.
- Separar tipo general, tipos reducidos, requisitos acumulativos, límites, prorrateos por adquirente, mantenimiento posterior y regularización por incumplimiento.
- Mostrar el resultado desglosado: base, tipo por tramo o supuesto, cuota, beneficio aplicado, fundamento legal, documentación y avisos.
- Probar copropiedad, varios adquirentes con circunstancias distintas, usufructo, inmuebles mixtos, vivienda habitual, rehabilitación y supuestos sin derecho a reducción.

### 2.2 ITP de vehículos usados
- Determinar punto de conexión y normativa aplicable por residencia/domicilio fiscal y demás reglas estatales pertinentes; no asumir que toda operación se liquida en Cantabria.
- Capturar fecha de devengo, tipo de vehículo, marca, modelo, variante, fecha de primera matriculación, cilindrada/potencia cuando sea relevante, antigüedad, estado/uso, precio declarado y valor fiscal oficial aplicable.
- Investigar y documentar el método de valoración de vehículos usado por Cantabria y la normativa estatal de precios medios/porcentajes de depreciación vigente en la fecha de devengo.
- No reutilizar tablas, porcentajes ni mínimos de Andalucía. No elegir por defecto el mayor entre precio y valor administrativo sin confirmar la regla legal exacta del supuesto.
- Identificar modelo/autoliquidación, canal de presentación, plazos, justificantes y enlaces oficiales. Distinguir transmisión entre particulares de operaciones sujetas a IVA u otros supuestos excluidos.
- Resultado con cálculo explicable, fuente de valoración y advertencias cuando falten datos de versión o equipamiento.

### 2.3 Impuestos y módulos adicionales
- ISD: sucesiones y donaciones, grupos de parentesco, reducciones estatales y autonómicas, bonificaciones, patrimonio preexistente, acumulación de donaciones, vivienda habitual, empresa/negocio y plazos.
- AJD y demás modalidades de ITPAJD que el proyecto decida incorporar: actos sujetos, sujeto pasivo, base, cuota fija/variable, tipos y supuestos especiales.
- No ampliar a IRPF, Patrimonio u otros tributos autonómicos hasta que el coordinador confirme prioridad y alcance. Preparar un inventario normativo separado si se solicita.

## 3. Fuentes oficiales obligatorias
Orden de autoridad:
1. Boletín Oficial de Cantabria (BOC): publicación original y correcciones.
2. BOE: legislación estatal y autonómica publicada oficialmente, texto y modificaciones.
3. Agencia Cántabra de Administración Tributaria (ACAT): trámites, modelos, instrucciones, servicios de ayuda y criterios publicados.
4. Ministerio de Hacienda: informe anual de tributación autonómica y normativa autonómica comparada, como fuente de contraste, no sustitutiva del boletín.
5. Dirección General del Catastro: valor de referencia y normativa/servicios estatales aplicables.
6. AEAT y DGT: reglas estatales, modelos y valoración de vehículos cuando sean competencia de estos organismos.
7. Portal de normativa autonómica y sedes electrónicas oficiales, verificando siempre que el documento sea auténtico y esté vigente.

Fuentes de partida localizadas:
- Texto refundido autonómico: Decreto Legislativo 62/2008, de 19 de junio (BOE, referencia BOCT-c-2008-90028): https://www.boe.es/buscar/act.php?id=BOCT-c-2008-90028
- Ley de Cantabria 3/2024, de 23 de diciembre: https://www.boe.es/eli/es-cb/l/2024/12/23/3
- Ley de Cantabria 5/2026, de 28 de abril, de Medidas Fiscales y Administrativas para 2026 (BOE-A-2026-10431): https://boe.es/buscar/doc.php?id=BOE-A-2026-10431
- Informe del Ministerio de Hacienda, Tributación Autonómica 2026, capítulo Cantabria: https://www.hacienda.gob.es/sgfal/financiacionterritorial/autonomica/capitulo-iv-tributacion-autonomica-2026.pdf

## 4. Hallazgos normativos iniciales — pendientes de consolidación
- El Decreto Legislativo 62/2008 es el texto refundido autonómico de referencia para tributos cedidos. Debe reconstruirse su texto vigente integrando todas las leyes posteriores, no utilizar una versión histórica aislada.
- La Ley 5/2026 modifica, entre otros, el artículo 9 del texto refundido. Para transmisiones de vivienda habitual, establece desde su entrada en vigor el esquema del 7 % hasta 300.000 euros y 9 % para el tramo que exceda de 300.000 euros. La implementación debe verificar fecha de vigencia, definición de valor total, devengo y aplicación a cada adquirente.
- La Ley 5/2026 modifica el requisito de edad de una de las vías de tipo reducido del artículo 9: menos de 40 años a la fecha de adquisición; en adquisiciones pro indiviso, el tipo reducido se aplica solo a sujetos que cumplan el requisito y en proporción a su participación.
- La Ley 5/2026 establece un tipo reducido del 5 % para adquisiciones de viviendas destinadas a inmediata rehabilitación, sujeto a requisitos formales y de mantenimiento de uso. Deben extraerse íntegramente todos los apartados y plazos antes de programar.
- El informe de Hacienda 2026 identifica una bonificación del 100 % en ISD mortis causa para grupos I y II; no codificarla sin verificar límites, condiciones, definición de grupos y artículo vigente directamente en el texto legal.
- Los anteriores son hallazgos de arranque, no una tabla fiscal completa ni autorización para activar el motor.

## 5. Matriz de investigación por impuesto
Para cada modalidad crear una ficha con:
- hecho imponible y supuestos no sujetos/exentos;
- punto de conexión y Administración competente;
- contribuyente y responsables;
- devengo y plazo de presentación;
- base imponible y reglas de valoración;
- tipo general, escala y tipos reducidos;
- reducciones, bonificaciones, límites y requisitos;
- reglas de copropiedad, usufructo, acumulación y prorrateo;
- modelo oficial, anexos y documentación;
- presentación telemática/presencial, pago y justificantes;
- artículos, norma, boletín, fecha de publicación y vigencia;
- ejemplos numéricos contrastados y casos límite;
- pruebas automatizadas vinculadas a cada regla.

## 6. Arquitectura e implementación
- Mantener aislamiento por comunidad autónoma: configuración Cantabria independiente, sin mutar constantes ni tablas de Andalucía.
- Separar motor estatal común de reglas autonómicas versionadas por fecha de devengo.
- No duplicar lógica general: reutilizar componentes compartidos mediante configuración explícita y tests de regresión.
- Versionar tablas y reglas con `valid_from`, `valid_to`, fuente normativa y referencia de artículo. Las reglas futuras no se aplican antes de su entrada en vigor.
- Guardar entradas y resultados con trazabilidad suficiente para reproducir el cálculo, respetando privacidad y minimización de datos.
- La interfaz debe explicar qué dato se pide, dónde obtenerlo y por qué afecta al cálculo. No pedir porcentajes fiscales al usuario si el sistema puede determinarlo de forma normativa.
- La salida será estimativa, no una autoliquidación oficial salvo que el proyecto haya implementado y validado expresamente ese flujo.

## 7. Pruebas y auditoría obligatorias
1. Pruebas unitarias por artículo y cada tipo/reducción.
2. Pruebas de límites: un céntimo por debajo, exactamente en el umbral y un céntimo por encima.
3. Fechas de devengo antes y después de cada modificación normativa.
4. Adquirentes múltiples con circunstancias distintas y porcentajes diferentes.
5. Valores de referencia, precios declarados, cargas, usufructo y nuda propiedad.
6. Casos no sujetos, exentos, incompatibilidades y pérdida posterior de beneficios.
7. Comparación independiente con ejemplos oficiales o liquidaciones reproducibles; documentar discrepancias.
8. Regresión de Andalucía y de las demás comunidades: comprobar que Cantabria no altera sus cálculos.
9. Seguridad: autorización Premium/Admin en servidor, RLS cuando corresponda, validación de entradas, no confiar en importes calculados por el navegador, secretos solo en servidor.
10. Ejecutar pruebas, lint/build y CodeQL disponible en el repositorio; registrar resultado, commit y errores pendientes. No afirmar que CodeQL o una batería se ejecutó si no hay evidencia del resultado.

## 8. Seguimiento normativo
- Vigilar BOC, BOE, ACAT y Hacienda; añadir AEAT/Catastro/DGT cuando afecten a una regla concreta.
- Mantener el mecanismo general de revisión periódica ya definido para el proyecto (seis revisiones diarias, cada cuatro horas, si sigue activo); no crear una automatización duplicada para Cantabria.
- Registrar cambio detectado, enlace, fecha, artículo afectado, fecha de efectos, calculadoras impactadas y pruebas necesarias.
- No cambiar automáticamente tipos ni fórmulas por una alerta. Requiere lectura de la publicación oficial, análisis de vigencia, pruebas y aprobación conforme al flujo central.

## 9. Entregables y orden de trabajo
**Fase A — Inventario y fuentes:** mapa de normas y modelos oficiales, texto consolidado y registro de lagunas.  
**Fase B — Especificación fiscal:** fichas completas de ITP vivienda, ITP vehículos, AJD e ISD si están en alcance.  
**Fase C — Motor:** configuración Cantabria, reglas temporales, trazabilidad y mensajes explicativos.  
**Fase D — Interfaz:** formularios, validaciones, ayuda y desglose de resultados.  
**Fase E — Pruebas:** escenarios, límites, regresión, seguridad y análisis estático/CodeQL.  
**Fase F — Revisión del coordinador:** informe de evidencias, incidencias abiertas y decisión de integración.  
**Fase G — Manual:** solo al final, ejecutar comprobaciones que requieran intervención humana, certificado, acceso a sede, validación colegiada o contraste externo no automatizable.

## 10. Criterios de finalización
Cantabria solo puede marcarse como completa cuando:
- todas las reglas activas están sustentadas por publicación oficial y vigencia;
- modelos, plazos, enlaces y trámites han sido contrastados;
- no hay tipos ni requisitos heredados accidentalmente de Andalucía;
- todos los escenarios críticos y pruebas de regresión pasan;
- el build y los controles de seguridad tienen resultado verificable;
- no quedan errores bloqueantes ni dudas normativas ocultas;
- el coordinador recibe el expediente de evidencias y acepta el cierre.

## 11. Registro de bloqueos iniciales
- **Pendiente:** localizar y verificar directamente en ACAT los modelos y procedimientos vigentes de ITPAJD para inmuebles y vehículos.
- **Pendiente:** reconstruir el texto consolidado del Decreto Legislativo 62/2008 con todas las modificaciones hasta 10/12/2026 y cotejarlo con BOC.
- **Pendiente:** extraer todos los requisitos, incompatibilidades y transitorios del artículo 9 tras Ley 5/2026.
- **Pendiente:** verificar normativa estatal y tabla vigente de valoración de vehículos para el ejercicio/fecha de devengo.
- **Pendiente:** decidir con el coordinador el alcance exacto de AJD e ISD y el orden de prioridad de módulos.
- **Pendiente:** inspeccionar la implementación real del repositorio antes de tocar código; este documento no acredita que el simulador esté ya implementado ni probado.
