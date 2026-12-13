# Protocolo autonómico · ITP vivienda usada · Cataluña
**Proyecto:** ITPRF ANDALUCÍA  
**Ámbito:** Cataluña exclusivamente. No modificar tipos, reglas, formularios ni catálogos de otras comunidades autónomas.  
**Corte normativo de trabajo:** 11-12-2026. Toda regla debe vincularse a su fecha de devengo y a una fuente oficial vigente.

## 1. Objetivo y criterio de finalización
Construir una implementación catalana equivalente en profundidad, trazabilidad y controles a los módulos autonómicos ya desarrollados. El objetivo operativo es llegar al 95 % con motor, interfaz, fuentes, pruebas y controles integrados. El 5 % restante queda reservado a revisión profesional final y validación documental/manual.

No se marcará una fase como completada por haber añadido únicamente un tipo impositivo o una pregunta al formulario. Cada regla necesita: fuente primaria, vigencia temporal, datos de entrada, cálculo, mensajes de elegibilidad/no elegibilidad, pruebas positivas y negativas y comportamiento seguro ante datos incompletos.

## 2. Fuentes oficiales de referencia
5. ATC, actualización de la definición de gran tenedor y Resolución DGTJ 5/2026: https://atc.gencat.cat/es/agencia/intermediacio/butlleti/93-art/index.html
6. ATC, publicación de la lista rural inicial y Resolución PRE/415/2026: https://atc.gencat.cat/es/agencia/noticies/detall-noticia/20260227-llista-municipis-rurals
1. Agencia Tributaria de Cataluña (ATC), compraventa de inmuebles: https://atc.gencat.cat/es/tributs/itpajd/operacions/immobles/compravenda-immobles/
2. ATC, tarifas, tipos impositivos y cuota: https://atc.gencat.cat/es/tributs/itpajd/tpo/tarifes-tipus/
3. Portal normativo BOE, Decreto legislativo 1/2024: https://www.boe.es/buscar/act.php?id=BOE-A-2024-6951
4. Publicaciones oficiales de la Generalitat y resoluciones de la Dirección General de Tributos y Juego que interpreten los supuestos especiales.

Las páginas ATC son la fuente operativa prioritaria para tarifas, requisitos y presentación. El BOE sirve para contrastar la norma consolidada. Registrar URL, fecha de consulta, artículo/resolución y fecha de efectos de cada cambio.

## 3. Reglas fiscales que debe cubrir el módulo
### 3.1 Base imponible y adquirentes
- Aplicar las reglas estatales de valor de referencia catastral y valor declarado/precio cuando corresponda: no sustituir la determinación jurídica de la base por una comparación simplista.
- Capturar valor total del inmueble, valor declarado, precio, valor de referencia, fecha de devengo y porcentaje adquirido por cada sujeto pasivo.
- En adquisiciones parciales, calcular la tarifa progresiva sobre el valor total del inmueble para obtener el tipo medio y aplicar ese tipo medio a la base individual de cada adquirente. No calcular los tramos únicamente sobre la cuota/participación individual.
- Varios compradores: evaluar por separado los requisitos personales y la participación de cada uno. No extender automáticamente un beneficio personal a quien no cumple sus requisitos.
- Separar TPO de operaciones sujetas a IVA/AJD, operaciones gratuitas, herencias, consolidaciones y otros hechos imponibles especiales.

### 3.2 Tarifa general TUB / TRT / TAM
- Escala marginal sobre el valor total: 10 % hasta 600.000 €; 11 % entre 600.000 y 900.000 €; 12 % entre 900.000 y 1.500.000 €; 13 % sobre el exceso.
- Calcular cuota íntegra total por tramos, dividir por el valor total para obtener el tipo medio y aplicar este tipo a la base imponible del adquirente.
- Diferenciar inmueble urbano, rústico y amarre cuando proceda; confirmar que el hecho imponible y el tipo están correctamente clasificados.

### 3.3 Tipos específicos del 20 %
- Gran tenedor (TGT): detectar el supuesto legal, alcance territorial y cómputo de inmuebles/superficies conforme a la fecha de devengo; excluir los supuestos legalmente excluidos, incluida la vivienda habitual propia cuando corresponda.
- Edificio entero de viviendas (TEH): distinguir edificio con dos o más viviendas, adquisición por uno o varios compradores, adquisición de todas las viviendas aunque existan locales, y exclusiones legales.
- Desglosar valores de uso residencial y otros usos; no aplicar el 20 % a locales u otras superficies no residenciales. Revisar elementos comunes y anexos según criterio ATC vigente.
- Si faltan datos sobre superficies, usos, composición, número de viviendas, condición del comprador o exclusiones, bloquear el cálculo automático del 20 % y emitir aviso de revisión; nunca aplicar un 20 % indiscriminado.

### 3.4 Tarifas reducidas
Implementar como reglas separadas y con requisitos verificables:
- THP: 7 % para vivienda de protección oficial, según requisitos y ámbito de aplicación.
- TUJ: 5 % para vivienda habitual de adquirente de 35 años o menos, con límite de renta y restantes requisitos vigentes.
- TUF: 5 % para familia numerosa, con acreditación y límite de renta incrementado por hijos adicionales cuando proceda.
- TMP: 5 % para familia monoparental, con acreditación y límite de renta.
- TUM: 5 % para adquirente con discapacidad igual o superior al 65 %, límite de renta y vivienda habitual.
- TVV: 5 % para víctima de violencia machista, acreditación y requisitos aplicables.
- TMR / TEA: 4 % / 3 % para vivienda habitual en municipio rural / municipio rural de atención especial, con validación de la lista oficial, núcleo cuando sea relevante y requisitos de residencia/unidad familiar.
- TRR / TRA: 4 % / 3 % para vivienda destinada a rehabilitación en municipio rural / rural de atención especial, con condiciones de antigüedad, renta, obras, plazos y justificación.
- No mezclar los requisitos de las tarifas de vivienda habitual con los de rehabilitación rural. Mostrar el código de tarifa aplicado y su fundamento.

#### 3.5 Gran tenedor: corte normativo 14.07.2026
- La Ley 11/2026 entra en vigor en esta materia el 14.07.2026. Para devengos desde esa fecha, la definición TGT se calcula con inmuebles urbanos de uso residencial situados en Cataluña: más de diez viviendas urbanas residenciales; o superficie construida residencial urbana ponderada superior a 1.500 m²; o cinco o más viviendas urbanas residenciales situadas en municipios declarados de mercado residencial tensionado, aunque pertenezcan a zonas distintas.
- Excluir la vivienda habitual propia del cómputo; excluir garajes y trasteros del recuento residencial; ponderar participaciones en cotitularidad y excluir elementos comunes del cómputo de superficie.
- Para devengos anteriores al 14.07.2026 se mantiene el criterio anterior, incluida la regla de zona tensionada única y la consideración de inmuebles residenciales rústicos fuera de zonas tensionadas. Si no se capturan esos datos históricos, bloquear el cálculo TGT automático.
- El 20 % TGT no se aplica cuando el adquirente destina el inmueble a su vivienda habitual. Verificar también las exclusiones de promotor social, entidad no lucrativa de vivienda vulnerable y sede/centro de trabajo.
- La condición de gran tenedor se determina antes de la adquisición; no se puede computar la vivienda que se está comprando para alcanzar el umbral.

### 3.6 Vigencia de beneficios rurales
- Para devengos desde el 24.02.2026, usar la lista publicada por Resolución PRE/415/2026; para los municipios incorporados al régimen especial desde el 29.09.2026, incorporar la Resolución PRE/3375/2026.
- Artesa de Segre y Tremp son supuestos de aplicación parcial: solo núcleos agregados, nunca la capital municipal.
- Las tarifas TMR/TEA/TRR/TRA se publican con vigencia del 20.08.2025 al 16.07.2029 según la ATC consultada; la fecha de devengo determina la lista aplicable.
- Para rehabilitación rural, verificar vivienda construida antes del 01.01.1970 y límite de renta de 36.000 € en la última declaración, además de destino habitual y restantes condiciones oficiales.

## 3.6 Vivienda habitual y mantenimiento del beneficio
- Comprobar ocupación efectiva y permanente dentro del plazo legal, permanencia mínima y excepciones justificadas.
- Registrar compromisos y fecha límite de cumplimiento. Advertir sobre autoliquidación complementaria e intereses si se pierde el beneficio.
- No marcar un beneficio como definitivo cuando su aplicación sea provisional o dependa de condiciones futuras.

## 4. Formulario Premium
El formulario debe preguntar solo lo necesario según la ruta elegida:
- Fecha de devengo y localización del inmueble; uso y clase de inmueble.
- Precio, valor declarado, valor de referencia, valor total y participación de cada comprador.
- Vivienda habitual; condición de joven y edad en devengo; renta IRPF relevante y mínimos; título de familia numerosa/monoparental; discapacidad y grado; acreditación de víctima; VPO.
- Para gran tenedor: número, ubicación, uso y superficie de inmuebles, titularidad directa/indirecta y exclusiones.
- Para edificio entero: número de viviendas, locales/otros usos, porcentajes de superficie y valores separados, número/identidad fiscal de compradores y posibles exclusiones.
- Para rural: municipio y núcleo, clasificación oficial y fecha de vigencia; residencia, unidad familiar e hijos/escolarización cuando sea requisito. Si existe algún hijo de 3 a 10 años inclusive, preguntar y validar el compromiso de mantener la escolarización durante el periodo mínimo de tres años; no exigir esa continuidad a hijos de 11 a 16 años. Los menores de 3 años están exentos de escolarización.
- Para rehabilitación: año de construcción, estado, obras previstas/ejecutadas, presupuesto, licencias, calendario y cumplimiento de plazos.

Las preguntas de Cataluña deben permanecer ocultas cuando se seleccione otra CCAA. Los campos compartidos deben conservar el patrón de visibilidad estricta y los identificadores catalanes existentes `house-premium-catalonia-*`.

## 5. Motor de cálculo y seguridad
- Mantener la tarifa catalana aislada en el selector territorial y evitar cambios en reglas de otras CCAA.
- Separar tarifa general, tipo medio por valor total, beneficios personales, tipos específicos y liquidación por adquirente.
- Usar cálculos decimales/precisos y redondeo monetario al final, no redondear prematuramente tipos medios.
- Validar fecha de devengo, importes finitos/no negativos, porcentajes entre 0 y 100, suma de participaciones, coherencia entre valor total y bases individuales.
- Si una regla no está implementada o falta prueba documental, mostrar cálculo general claramente etiquetado o bloquear el resultado especial. Nunca inferir elegibilidad a partir de una sola casilla.
- El servidor debe volver a validar permisos Premium/Admin y recalcular la cuota; no confiar en resultados enviados por el navegador.
- Guardar versión de reglas, fecha de consulta de fuentes, tarifa/código, desglose y advertencias en el resultado.

## 6. Matriz mínima de pruebas
1. 600.000 €: cuota general 60.000 €.
2. 900.000 €: cuota general 93.000 €.
3. 1.500.000 €: cuota general 165.000 €.
4. 1.800.000 €: cuota general 204.000 €.
5. Compra del 50 % de inmueble de 1.000.000 €: cuota total de escala 105.000 €, tipo medio 10,5 %, cuota individual 52.500 € sobre base de 500.000 €.
6. Compra del 50 % de inmueble de 700.000 €: cuota íntegra total de escala 71.000 €, tipo medio aproximado 10,142857 %, cuota individual 35.500,50 €, aplicando el tipo medio publicado por la ATC (10,143 %).
7. Ley 11/2026: fecha 13.07.2026 y 14.07.2026 para validar el corte de definición de gran tenedor.
10. Derechos adquiridos: pleno dominio, parte indivisa, usufructo/uso/superficie y nuda propiedad, comprobando la elegibilidad de cada tarifa.
8. Gran tenedor: 10 viviendas, 11 viviendas, 1.500 m², 1.500,01 m², 4,99 y 5 viviendas equivalentes en municipios tensionados; exclusión de vivienda habitual propia.
9. TEH: edificio con una vivienda (no aplica), dos viviendas, edificio mixto residencial/locales, uno y varios adquirentes, excepción de máximo cuatro viviendas destinadas a habitual del comprador y familiares.
6. Dos adquirentes con participaciones y circunstancias personales diferentes: evaluar cada uno de forma independiente.
7. Tarifa TUJ: límites de edad y renta justo por debajo, en el límite y por encima.
8. TUF/TMP: título vigente/ausente, renta y aumento por hijos adicionales.
9. TUM: discapacidad 64,99 % / 65 % y límite de renta.
10. TVV: acreditación y destino habitual; ausencia de acreditación.
11. THP: vivienda protegida y supuesto no protegido.
12. TMR/TEA: municipio rural, rural de atención especial, municipio no incluido y cambio de lista por fecha.
13. TRR/TRA: antigüedad, renta, obras y plazos; incumplimiento.
14. TGT: umbrales de número de inmuebles/superficie y exclusiones.
15. TEH: edificio residencial completo, locales mixtos, adquisición parcial del edificio y exclusiones.
16. IVA/AJD, donación, herencia o dato esencial ausente: impedir el cálculo TPO ordinario.
17. Fechas anteriores y posteriores a cada cambio legal: aplicar la versión normativa correcta.
18. Verificar que cambiar de Cataluña a otra CCAA no altera ningún campo ni resultado de esa otra CCAA.

## 7. Estado de implementación a 11-12-2026
- [x] Cataluña está incluida en el selector territorial.
- [x] Enlace de referencia de Cataluña actualizado a la página oficial de tarifas de la ATC.
- [x] Corregida la escala general para adquisiciones parciales: tipo medio calculado sobre el valor total y aplicado a la base individual.
- [x] Incorporada la vigencia histórica de la escala general: 8 % (01.07.2010–31.07.2013), 10 % plano (01.08.2013–30.03.2017), 10 % hasta 1.000.000 € y 11 % sobre el exceso (31.03.2017–26.06.2025), y escala progresiva 10/11/12/13 % desde 27.06.2025 en motores gratuito y Premium.
- [x] Ajustados los límites históricos de renta (30.000 € y 12.000 € por hijo adicional antes de 18.03.2023; 36.000 € y 14.000 € desde esa fecha) y la edad joven (32 años hasta 26.06.2025; 35 desde 27.06.2025).
- [x] Replicado el redondeo del tipo medio del ejemplo ATC en el motor gratuito y Premium.
- [x] Campos Premium catalanes preexistentes identificados para renta, familia numerosa/monoparental, compradores, violencia machista, gran tenedor, edificio entero y municipios rurales.
- [x] Integrar en servidor las reglas TUJ/TUF/TMP/TUM/TVV/THP con límites de renta, edad, títulos, acreditación de discapacidad/VPO y compromiso de vivienda habitual; distinguir derechos adquiridos y excluir nuda propiedad en los tipos reducidos que no la admiten.
- [~] La determinación automática de la última declaración IRPF ya está implementada y probada (ejercicio 2024 antes del 08.04.2026; ejercicio 2025 desde el 09.04.2026; el 08.04.2026 pasa a revisión por ambigüedad horaria). La carga/validación documental real sigue pendiente. TEH está probado para un único adquirente, varios adquirentes con perfiles distintos y la excepción de hasta cuatro viviendas; queda pendiente separar automáticamente la vivienda habitual individual de un adquirente dentro de una compra de edificio por varios compradores, por lo que ese supuesto se bloquea de forma segura.
- [x] Incorporados al formulario y al servidor los cuatro regímenes rurales TMR/TEA/TRR/TRA, con vigencias 20.08.2025–16.07.2029, renta familiar, menores de 16 años y escolarización (exención para menores de 3; primer periodo escolar posterior al devengo; continuidad durante tres años para hijos de 3–10, conforme a Resolución 4/2026), antigüedad de vivienda, coste de obras superior al 25 %, plazo de dos años, ocupación en 12 meses y residencia de tres años. Se han añadido pruebas para TMR/TEA y TRR/TRA, umbral de renta y coste de rehabilitación; la revisión documental especializada permanece pendiente.
- [x] Implementar TGT para devengos desde 14.07.2026 con tres métricas declaradas (número de viviendas urbanas residenciales de plena titularidad, superficie ponderada y viviendas en municipios tensionados) y ponderación de participación adquirida.
- [x] Implementar TEH para un único adquirente del 100 % del edificio, con desglose de valor residencial y otros usos; el 20 % se limita a la parte residencial y los otros usos aplican escala general.
- [x] Añadir confirmación explícita de exclusiones TGT/TEH (promotor social, entidad no lucrativa de vivienda vulnerable y destino a sede/centro de trabajo); no se aplica el tipo especial cuando se declara una exclusión.
- [~] TEH para varios compradores: el servidor permite calcular individualmente la participación de cada adquirente; el comprador gran tenedor aplica 20 % a su parte residencial y escala general a usos no residenciales; los demás compradores aplican tarifa general sobre su propia base. Se mantiene bloqueo si un adquirente destina una vivienda a habitual y no se ha separado su valor, o si faltan datos del edificio. Cada comprador debe tramitar un cálculo separado con sus propios datos.
- [x] Integrar reglas catalanas en la Edge Function Premium con JWT obligatorio y validación en servidor; los supuestos no soportados se bloquean en vez de calcularse por aproximación.
- [x] Comprobación de sintaxis del cliente JS y del motor territorial gratuito; la Edge Function se ha desplegado correctamente y permanece ACTIVE con JWT obligatorio. [ ] Falta ejecutar pruebas integradas de extremo a extremo con sesiones Premium/Admin reales y escenarios de regresión.
- [ ] Completar pruebas automatizadas de frontera, concurrencia de adquirentes y regresión de las demás CCAA. Se han contrastado aritméticamente los hitos de escala y el caso de adquisición del 50 %; falta ejecutar pruebas integradas en navegador/servidor.
- [ ] Validación manual final de fuentes, textos y casos con especialista tributario.

**Progreso técnico acreditado tras esta tanda: 75 %.** Están integrados el catálogo rural histórico y vigente, el control temporal PRE/3375, los cuatro tipos rurales, la escolarización, la determinación del ejercicio IRPF, TGT/TEH y pruebas automatizadas de adquirente único y múltiple. El 25 % restante comprende principalmente la carga/validación documental real, el reparto de la vivienda habitual dentro de una adquisición TEH por varios compradores y la revisión profesional final de anexos y casos límite. El objetivo sigue siendo 95 %.


## Actualización territorial y controles de formulario (11.12.2026)

- La ATC confirma que, desde el 29.09.2026, se incorporan al régimen especial rural los municipios publicados por Resolución PRE/3375/2026.
- La resolución incorpora municipios al régimen especial; la relación consultada incluye Alguaire, Arbeca, Avià, Bagà, Bellvís, Falset, el Perelló, el Pont de Suert, Prats de Lluçanès, Santa Coloma de Queralt, Sort y Torregrossa. La relación de 12 municipios se contrasta automáticamente con los registros y la clasificación de régimen especial del catálogo oficial en vivo; si falta un registro o la clasificación no coincide, el validador falla y el backend no concede el tipo reducido. La publicación identifica su inclusión en el régimen especial; no se presume que sean municipios rurales de atención especial (MRAE).
- Fuente normativa de lista inicial: Resolución PRE/415/2026, DOGC núm. 9611, 24.02.2026. La lista clasifica cada municipio como MR o MRAE y contiene los supuestos de aplicación parcial.
- Fuente de ampliación: Resolución PRE/3375/2026, DOGC núm. 9760, 29.09.2026.
- Se corrige el formulario: el contador de viviendas para el umbral de más de diez debe ser entero, y el número de adquirentes de TEH se limita a 100, coherente con la validación del servidor.
- Se actualiza el texto informativo TEH para que no afirme que el motor bloquea todo cálculo: ya admite el cálculo individualizado de adquirentes. Se mantiene la limitación cuando falta el desglose de vivienda habitual.

### Control crítico automatizado

La aplicación TMR/TEA/TRR/TRA en Premium consulta el conjunto oficial Dades Obertes Catalunya (7gqm-722r) para la clasificación vigente desde el 24.02.2026 y usa el catálogo histórico versionado de 608 registros para devengos anteriores. El motor exige validación de municipio y núcleo en Artesa de Segre/Tremp; si la fuente remota falla, está incompleta o presenta categorías desconocidas, bloquea el beneficio y no lo estima. La ampliación PRE/3375/2026 se limita a su fecha de efectos (29.09.2026) y no convierte por sí sola a sus municipios en MRAE.


### Desglose de los umbrales de gran tenedor

Se precisa la captura separada de los tres umbrales de la ATC: (1) más de diez inmuebles urbanos residenciales en propiedad plena o nuda al 100 %, excluida la vivienda habitual propia; (2) más de 1.500 m² de superficie residencial construida computable, ponderada por titularidad y excluidos elementos comunes, garajes y trasteros; (3) cinco o más viviendas equivalentes en municipios de mercado residencial tensionado, sumando porcentajes de cotitularidad aunque estén en distintas zonas tensionadas para devengos desde 14.07.2026. No se debe mezclar el contador entero del primer umbral con los porcentajes del tercero.

Fuente ATC: apartado TGT de la página de tarifas, especialmente reglas de propiedad y cómputo, y Ley 11/2026 / Resolución DGTJ 5/2026.


## Segunda tanda de continuidad (11.12.2026)

- Se ha endurecido la consulta del catálogo rural vigente: se rechazan registros sin municipio, sin clasificación, duplicados tras normalización o con categorías que no contengan una clasificación rural reconocible. También se valida expresamente la categoría del municipio seleccionado antes de asignar 3 % o 4 %.
- Se conserva el comportamiento fail-closed: si la API oficial no responde, entrega menos de 590 registros o no puede verificarse el municipio, no se concede el tipo rural.
- Desplegada la Edge Function `premium-itp-housing-calculate` en Supabase de producción, versión 244, con `verify_jwt=true`.
- Añadida la workflow de GitHub Actions `.github/workflows/catalonia-housing-validation.yml`, que ejecuta `deno check` del motor y pruebas de regresión regionales/Cataluña en cada cambio relevante.
- Añadida una prueba estática para impedir que categorías vacías, desconocidas o duplicadas se interpreten como municipio rural.
- Commit del motor: `5439385ebf94b485fe32146b0107cbb81dc274bc`. Commit de pruebas: `a6cb3ea7fea9fe27e19463a7524c6d409118b9a6`. Commit de workflow: `b80f52f74be575a75bb9a0ce8293728b14947914`.
- En el momento de esta actualización, la ejecución automática de validación está en curso; no se declara superada hasta recibir su resultado.
- La estimación técnica global se actualiza al 75 % tras completar la validación del catálogo en vivo, la fecha PRE/3375, la continuidad escolar, el ejercicio IRPF y los escenarios TEH de adquirente único/múltiple. El objetivo operativo sigue siendo 95 %; quedan la carga documental real, el caso TEH con vivienda habitual individual dentro de compra múltiple y la revisión manual especializada.


### Corrección tras contraste en vivo del catálogo (11.12.2026)

- La validación en GitHub Actions detectó una categoría real adicional del conjunto oficial: `municipi amb aplicació de les mesures del règim especial` (por ejemplo, Alguaire). No es una categoría desconocida ni debe clasificarse como MRAE; se trata del régimen especial incorporado por PRE/3375/2026 y, a efectos de la regla TMR/TEA, no se presume atención especial.
- Se corrigió el motor para reconocer expresamente las etiquetas oficiales de régimen especial en catalán y castellano, sin confundirlas con la categoría rural de atención especial. Las etiquetas MRAE siguen siendo las únicas que activan el 3 %; rural ordinario y régimen especial sin MRAE aplican el 4 %, si se cumplen los restantes requisitos.
- Se corrigió también el validador automático del catálogo en vivo y se añadió cobertura de esta categoría a las pruebas.
- La validación de la API oficial, el chequeo de tipos Deno y la suite de regresión regional/Cataluña han finalizado correctamente en GitHub Actions: ejecución `48732057816`, resultado `success`.
- Edge Function desplegada de nuevo en Supabase: versión 245, estado ACTIVE y JWT obligatorio.
- El catálogo vigente se comprueba ahora de forma automática contra el endpoint oficial: mínimo de 590 registros, municipios y clasificaciones no vacíos, sin duplicados normalizados, categorías rurales/régimen especial reconocidas y presencia de Artesa de Segre y Tremp.
- Se mantiene la estimación global del 75 % hasta completar la validación documental real y los casos TEH mixtos que requieren desglose individual.


### Regresión E2E de catálogo vigente (11.12.2026)

- Se añadieron dos pruebas integradas contra el catálogo oficial en vivo: Alguaire (régimen especial PRE/3375/2026, 4 %) y Abella de la Conca (MRAE, 3 %).
- El workflow de Cataluña ya autoriza únicamente el acceso de red al dominio oficial `analisi.transparenciacatalunya.cat` para estas pruebas.
- Resultado de GitHub Actions: ejecución `48732191220`, validación del catálogo en vivo, `deno check` y pruebas de regresión completadas con `success`.
- El motor de producción permanece en Supabase versión 245 (ACTIVE, JWT obligatorio). Las pruebas E2E confirman que el catálogo vigente no confunde el régimen especial PRE/3375 con la categoría MRAE.


### Continuidad escolar conforme a Resolución 4/2026 (13.12.2026)

- Contraste directo de la Resolución 4/2026 de la Direcció General de Tributs i Joc, publicada por la ATC en Connect@ 92.
- La resolución aclara que la escolarización debe producirse en el municipio rural o en el centro de otro municipio al que esté adscrito el centro rural cuando no sea posible escolarizar en el municipio de residencia (inexistencia de centro o falta de plazas).
- Para un hijo de hasta 16 años, el requisito puede cumplirse en el primer periodo de actividad escolar que comience después del devengo; también vale si se escolariza antes de ese periodo.
- Los menores de 3 años no están sujetos al requisito de escolarización.
- Si el hijo tiene 10 años o menos en el devengo, la escolarización debe mantenerse durante los tres años mínimos de permanencia de la vivienda habitual. Para hijos de 11 a 16 años no se impone automáticamente esa continuidad de tres años.
- Cambios implementados: dos declaraciones adicionales en el formulario Premium para identificar hijos escolarizables de 3 a 10 años y confirmar continuidad escolar durante tres años; serialización al backend; validación obligatoria en servidor; prueba de regresión para rechazo, cumplimiento y supuestos de hijos mayores.
- Fuente primaria: Resolució 4/2026, especialmente páginas 3 a 6; ATC Connect@ núm. 92, actualización 28.09.2026.
- CI de Cataluña superado tras estos cambios: validación del catálogo oficial en vivo, `deno check` y suite de regresión regional/Cataluña, ejecución `49066897589` con resultado `success`. Edge Function de producción desplegada con el nuevo contrato de entrada: versión 248, estado ACTIVE y `verify_jwt=true`. La publicación de GitHub Pages del commit de implementación `b4b179c4fc43135d0d7919089cb8c1654ae40cfe` finalizó correctamente: ejecución `49066672294`, resultado `success`.


### Despliegue de la validación escolar (13.12.2026)

- La nueva validación de continuidad escolar para hijos de 3 a 10 años se encuentra desplegada en producción en la Edge Function `premium-itp-housing-calculate`, versión 246, ACTIVE y JWT obligatorio.
- La suite de Cataluña ejecutada sobre el commit `b4b179c4fc43135d0d7919089cb8c1654ae40cfe` terminó correctamente: ejecución `49066672283`, resultado `success`; catálogo oficial en vivo, chequeo Deno y regresión regional completados, incluidas las declaraciones de edad contradictorias y la exención de menores de 3 años.
- El HTML del formulario y el cliente de envío se actualizaron para transmitir las dos nuevas confirmaciones; el backend vuelve a validar el requisito sin confiar en el navegador.
- La publicación de GitHub Pages está en cola/en curso en el momento de esta anotación; no se marca como completada hasta confirmar el resultado del workflow.


- Corrección defensiva adicional: el backend rechaza que se declaren simultáneamente hijos de 3–10 años y que todos los hijos son menores de 3 años. Se mantiene la exención de escolarización para menores de 3 años y la obligación de continuidad para los de 3–10 años.
- Nueva versión de producción tras esta corrección: Edge Function v247, ACTIVE, JWT obligatorio.
- GitHub Actions Cataluña: ejecución `49066672283` superada; GitHub Pages: ejecución `49066672294` superada.


### TEH/TGT y compradores múltiples: corrección y regresión superada (13.12.2026)

- Se encontró y eliminó un bloqueo heredado que rechazaba todas las adquisiciones de edificio completo en Cataluña antes de llegar al motor TEH/TGT. La lógica específica ya existente quedaba, por tanto, inalcanzable en producción.
- El backend ahora permite los supuestos soportados y conserva bloqueos cuando faltan datos esenciales: número de viviendas, desglose de valor residencial/otros usos, valor total coherente y número de compradores.
- Se añadieron pruebas E2E para dos compradores: comprador no gran tenedor (su participación tributa por tipo medio general sobre el valor total) y comprador gran tenedor (20 % sobre su participación residencial y escala general sobre otros usos). También se prueba el bloqueo cuando el desglose no suma el valor fiscal total.
- Resultado de CI: `49066897589`, 34 pruebas superadas y 0 fallidas; catálogo oficial en vivo y `deno check` también correctos.
- Edge Function de producción desplegada: versión 249, ACTIVE, JWT obligatorio.
- GitHub Pages publicó correctamente el commit de implementación `fe58f378a0bc790e6ce89f2841dbf70659f0b935`: workflow `49066897432`, resultado `success`.
- El bloqueo heredado se ha retirado sin relajar la validación de datos ni los controles de acceso.
- Nueva estimación técnica de Cataluña: 75 %. Queda completar la revisión documental de anexos y supuestos especiales, el desglose de vivienda habitual en adquisiciones TEH con varios compradores y la auditoría manual de casos límite; no se considera cerrada al 95 % hasta resolverlos.


### Declaración obligatoria del tramo de edad familiar (13.12.2026)

- Se ha cerrado un hueco de entrada: no bastaba con preguntar si había un hijo de 3–10 años, porque una omisión podía interpretarse como ausencia de ese tramo y el backend no conocía las edades individuales.
- El formulario y la Edge Function exigen ahora exactamente una de estas declaraciones: (1) todos los hijos son menores de 3 años; (2) existe al menos un hijo de 3–10 años inclusive; (3) no hay hijos de 3–10 años y, si existen hijos de 11–16, se cumple la escolarización.
- Las declaraciones de tramos incompatibles o la ausencia de selección bloquean el tipo reducido. Si existe un hijo de 3–10 años, se exige además confirmar continuidad de escolarización durante el periodo mínimo de tres años.
- Se ha corregido el texto de interfaz: los menores de 3 años están exentos; los niños que ya han cumplido 3 años entran en el requisito de escolarización.
- Se actualizó el envío del cliente y se desplegó la Edge Function v249 (ACTIVE, JWT obligatorio).
- Validación GitHub Actions Cataluña: ejecución `49067101350`, 35 pruebas superadas y 0 fallidas; validación del catálogo oficial en vivo y `deno check` correctos.
- Publicación GitHub Pages: workflow `49067101360`, resultado `success`.


### Integridad de PRE/3375/2026 y despliegue final de la tanda (13.12.2026)

- Se refuerza el backend: ningún municipio puede obtener el tipo rural si no existe su registro en el catálogo oficial vigente, aunque figure en la lista auxiliar de PRE/3375/2026.
- La fecha de efectos de PRE/3375/2026 (29.09.2026) se valida también contra la clasificación oficial del registro; no depende exclusivamente de la lista auxiliar de nombres.
- El validador automático contrasta los 12 municipios de la relación auxiliar PRE/3375/2026 con su presencia y clasificación de régimen especial en el conjunto oficial en vivo. Se corrigió la normalización de artículos finales (por ejemplo, «Perelló, el») para que coincida con el backend.
- Validación CI Cataluña: ejecución 49067405485, resultado success; 35 pruebas superadas, 0 fallidas, catálogo oficial en vivo y deno check correctos.
- Edge Function de producción: versión 255, ACTIVE y JWT obligatorio. Se verificó expresamente que incluye las validaciones de tramo de edad, presencia obligatoria del municipio oficial, fecha PRE/3375 y eliminación del bloqueo TEH obsoleto.
- GitHub Pages: el workflow nativo 49067404750 finalizó correctamente. El workflow personalizado de despliegue tuvo un error transitorio al recuperar metadatos del artefacto; el despliegue nativo de Pages sí terminó con éxito.


### Determinación automática de la última declaración IRPF (13.12.2026)

- Contraste ATC: la última declaración relevante es la última presentada o que se habría podido presentar antes de la transmisión; una declaración presentada después del devengo no puede usarse retroactivamente para mejorar el requisito de renta (Resoluciones DGTJ 1/2025 y 2/2025).
- Para devengos de 2026, la AEAT abrió la campaña de Renta 2025 el 08.04.2026 y cerró el plazo general el 30.06.2026. Por tanto, antes del 08.04.2026 el último ejercicio que podía presentarse era 2024; desde el 09.04.2026 es 2025.
- El devengo del propio 08.04.2026 se deriva a revisión documental, porque la fecha sin hora no permite determinar si la declaración 2025 podía presentarse antes de la transmisión.
- El backend devuelve `incomeDeclarationYear`, incorpora el ejercicio correspondiente a la nota del resultado y el cliente lo muestra junto al cálculo. El formulario informa del ejercicio a utilizar tanto en los límites generales como en los rurales.
- Se aplica a los supuestos catalanes sujetos a límite de renta: joven, familia numerosa, monoparental, discapacidad, violencia machista y tarifas rurales/rehabilitación rural.
- Fuentes: ATC, [Tarifas y tipos impositivos](https://atc.gencat.cat/es/tributs/itpajd/tpo/tarifes-tipus/); AEAT, [Inicio campaña Renta 2025](https://sede.agenciatributaria.gob.es/Sede/todas-noticias/2026/abril/8/inicio-campana-renta-patrimonio-2025.html) y [fechas de campaña](https://sede.agenciatributaria.gob.es/Sede/ayuda/calendario-contribuyente/calendario-contribuyente-2026/recuerde/fechas-campana-renta-patrimonio.html).
- CI Cataluña: ejecución `49067754481`, 36 pruebas superadas y 0 fallidas; validación del catálogo vivo y `deno check` correctos.
- Edge Function desplegada en producción: versión 255, ACTIVE, JWT obligatorio. GitHub Pages: ejecución `49067754470`, resultado `success`.


### Regresión adicional de rehabilitación y edificios completos (13.12.2026)

- Se añadieron pruebas E2E para TRR (4 %) y TRA (3 %), incluyendo el límite de renta de 36.000 €, el coste de obras estrictamente superior al 25 % del valor sin suelo y el bloqueo de supuestos que no superan el umbral.
- Se añadió prueba de TEH para un único adquirente: 20 % solo sobre usos residenciales y escala general sobre otros usos.
- Se añadió prueba de la excepción para persona física que adquiere un edificio de 2–4 viviendas para vivienda habitual propia y de familiares hasta segundo grado; también se comprueba que la excepción se bloquea cuando hay varios compradores.
- Se mantiene bloqueado el supuesto de varios adquirentes cuando uno destina una vivienda a su vivienda habitual y no se ha separado su valor individual; la ATC exige aplicar a esa vivienda la tarifa general o reducida correspondiente, por lo que no se calcula el 20 % ni TUB de forma indiscriminada.
- CI Cataluña: ejecución `49068060233`, 40 pruebas superadas y 0 fallidas; catálogo oficial en vivo, tipado Deno y primer periodo escolar posterior al devengo correctos.


## Corrección de derechos de adquisición en tarifas reducidas (13-12-2026)

La revisión de la ficha vigente de tarifas de la Agencia Tributaria de Cataluña detectó una condición demasiado restrictiva: TUF (familia numerosa) y TUJ (persona joven) solo aceptaban pleno dominio en el motor, aunque la ATC indica expresamente que también admiten derecho de superficie, usufructo y derecho de uso; excluyen la nuda propiedad (Consulta DGTJ 408/25). Se ha corregido la condición para que TUF y TUJ compartan el conjunto de derechos admisibles ya utilizado por TMP y TUM. Se amplían las pruebas E2E para comprobar los tres derechos admitidos y el rechazo de la nuda propiedad en TUF y TUJ. La fuente oficial también recoge esta regla para TMP, TUM y TVV.
