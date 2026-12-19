# Vigilancia fiscal — 19-12-2026
## Andalucía: actualización anual de municipios con problemas de despoblación para 2027

**Estado:** novedad oficial confirmada; actualización de catálogo y pruebas pendiente. No se modifican motores ni se despliega.

### Fuente primaria y vigencia

- Resolución de 10 de diciembre de 2026 de la Dirección General de Tributos, publicada en BOJA núm. 242 de 17-12-2026, páginas 16623/1 a 16623/7.
- Publica el anexo de municipios andaluces con problemas de despoblación para el ejercicio 2027.
- La resolución se aplica a hechos imponibles producidos del 01-01-2027 al 31-12-2027 (apartado segundo).
- Fundamento: Ley 5/2021, arts. 8 (criterio de población inferior a 3.000 habitantes), 11.2 (deducción IRPF por nacimiento/adopción/acogimiento) y 43 y 50 (tipos reducidos TPO/AJD).
- Cifras poblacionales: revisión del Padrón a 01-01-2026 declarada oficial por Real Decreto 1089/2026, de 2 de diciembre, BOE núm. 300 de 03-12-2026; efectos 31-12-2026.

Fuente: https://www.juntadeandalucia.es/boja/2026/242/s54
PDF oficial: https://www.juntadeandalucia.es/boja/2026/242/BOJA26-242-00007-16623-01_00347848.pdf

### Efecto fiscal

La lista 2027 determina qué municipios pueden cumplir el requisito territorial de:
- TPO: tipo reducido andaluz del 3,5% para vivienda habitual en municipio con problemas de despoblación, sujeto al límite de valor y restantes requisitos del art. 43 de la Ley 5/2021.
- AJD: tipo reducido correspondiente del art. 50 de la Ley 5/2021, sujeto a sus requisitos.
- IRPF autonómico: importe incrementado de la deducción por nacimiento, adopción o acogimiento familiar del art. 11.2.

La lista es anual y no debe reutilizarse fuera de su ejercicio. La norma publicada no cambia el tipo general andaluz del 7% TPO ni el 1,2% AJD.

### Hallazgo concreto en código

1. `itp-vivienda-territorios.js` contiene `ANDALUSIA_RURAL_2026`; la aplicación del tipo rural exige fecha con prefijo `2026-` y etiqueta la fuente como Resolución BOJA de 15-12-2025. Por tanto, la calculadora gratuita no aplica el beneficio rural a devengos de 2027.
2. `supabase/functions/premium-itp-housing-calculate/index.ts` contiene también `ANDALUSIA_RURAL_2026`. La validación del perfil rural rechaza fechas fuera del 01-01-2026/31-12-2026 y el mensaje indica que la lista integrada solo vale para 2026. El motor Premium bloquea el supuesto 2027 en lugar de verificar la lista nueva.
3. En `supabase/functions/premium-itp-housing-calculate/tests/regional-rules.test.ts` no se ha localizado una prueba específica de Andalucía rural para los ejercicios 2026/2027.

**Clasificación:** brecha funcional/territorial demostrada para devengos 2027; no se ha demostrado una liquidación errónea para 2026. El bloqueo actual en Premium es conservador, pero deja sin calcular un beneficio legal disponible cuando el municipio y demás requisitos sí se cumplen.

### Pruebas de regresión necesarias antes de cambiar los motores

- Catálogo 2027 completo y normalizado exactamente desde el anexo oficial; validar duplicados, cardinalidad y municipios de cada provincia.
- Devengo 31-12-2026: aplicar solo lista 2026.
- Devengo 01-01-2027 y 31-12-2027: aplicar solo lista 2027.
- Devengo 01-01-2028: no reutilizar automáticamente lista 2027; bloquear hasta publicación de lista 2028.
- Municipio incluido en lista 2027: elegibilidad territorial positiva, sin saltarse límite de valor, vivienda habitual ni requisitos personales del art. 43.
- Municipio excluido de lista 2027: no aplicar el 3,5% rural.
- Pruebas de aislamiento: el cambio de catálogo de Andalucía no altera Aragón ni ninguna otra CCAA.
- Verificar por separado el tipo AJD del art. 50 y la deducción IRPF del art. 11.2; no inferirlos del cálculo TPO.

### Bloqueo deliberado

No se ha reemplazado el catálogo 2026 ni se ha creado un catálogo 2027 parcial: el anexo oficial debe incorporarse íntegramente, con control de nombres y comparación exacta. La regla jurídica territorial y sus fechas están determinadas; el conjunto completo de datos necesita extracción/validación automatizada antes de editar el motor. No inventar municipios ni mantener nombres de 2026 por presunción.

### Otras novedades revisadas el 19-12-2026

- BOE núm. 314 de 19-12-2026: no se detecta disposición tributaria sustantiva que altere los motores de ITP/AJD, IRPF, ISD, IVA o Sociedades. La disposición del Ministerio de Hacienda publicada es una resolución de precios de labores de tabaco.
- BOE núm. 313 de 18-12-2026: Órdenes HAC/1366/2026 y HAC/1367/2026 sobre delegación de gestión censal e inspección del IAE; no se ha identificado impacto directo en las calculadoras cubiertas.
- AEAT, novedades de diciembre: calendario del contribuyente 2027 publicado el 16-12-2026; consultar para plazos de modelos, sin modificar cálculos.
- Se mantiene pendiente comprobar en fuente parlamentaria la convalidación o derogación del RDL 43/2026; no se afirma un estado no verificado.

Fuentes:
- BOE 19-12-2026: https://www.boe.es/boe/dias/2026/12/19/
- BOE 18-12-2026: https://www.boe.es/boe/dias/2026/12/18/
- AEAT novedades diciembre 2026: https://sede.agenciatributaria.gob.es/Sede/todas-noticias/2026/diciembre.html
- Normativa ITP/AJD Andalucía: https://www.juntadeandalucia.es/organismos/economiahaciendayfondoseuropeos/areas/tributos-juego/tributos/paginas/impuestos-cedidos-transmisiones.html

**Control de cambios:** solo documentación de auditoría. Sin cambios de fórmulas, sin ejecución de tests, sin fusión y sin despliegue.
