# Auditoría autonómica IRPF 2025 — Cataluña

Estado: auditoría documental de las 13 deducciones autonómicas, escala y casillas Modelo 100. No se ha implementado el motor completo de deducciones catalanas. Básica y Premium incorporan la escala autonómica 2025 y el mínimo general de 5.550 €, pero no las deducciones ni los datos familiares, de vivienda, inversiones o situaciones laborales especiales. La calculadora no equivale a Modelo 100 íntegro.

## 1. Fuentes oficiales

- AEAT, Manual práctico de Renta 2025, Cataluña: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-cataluna.html
- Agència Tributària de Catalunya, tarifas IRPF ejercicio 2025: https://atc.gencat.cat/es/tributs/irpf/
- Decreto Legislativo 1/2024, de 12 de marzo, libro sexto del Código tributario de Catalunya, texto consolidado: https://www.boe.es/buscar/act.php?id=BOE-A-2024-6951
- Decreto-ley 5/2025, de 25 de marzo, art. 3.1, modificación de la escala con efectos 1-1-2025: https://www.boe.es/diario_boe/txt.php?id=BOE-A-2025-10270
- BOE, Orden HAC/277/2026, Modelo 100 ejercicio 2025, Anexo B.5: https://www.boe.es/buscar/pdf/2026/BOE-A-2026-7041-consolidado.pdf

## 2. Parámetros autonómicos

### Escala autonómica 2025

La escala codificada en ambos motores coincide con AEAT y con el art. 611-1 del Libro sexto del Código tributario de Cataluña:

| Base liquidable hasta | Tipo marginal |
|---:|---:|
| 12.500 € | 9,50 % |
| 22.000 € | 12,50 % |
| 33.000 € | 16,00 % |
| 53.000 € | 19,00 % |
| 90.000 € | 21,50 % |
| 120.000 € | 23,50 % |
| 175.000 € | 24,50 % |
| En adelante | 25,50 % |

**Riesgo temporal:** la escala cambió con efectos 1-1-2025 por el art. 3.1 del Decreto-ley 5/2025. No se debe usar la escala catalana 2024. Los umbrales y tipos codificados (12.500/22.000/33.000/53.000/90.000/120.000/175.000) son los vigentes para Renta 2025.

### Mínimo personal y familiar

Cataluña fija mínimo del contribuyente de 5.550 € anuales, coincidente con el estatal. Los incrementos de edad, descendientes, ascendientes y discapacidad se rigen por la normativa estatal. El valor 5.550 € es correcto para el supuesto básico de 18–64 años; el motor debe seguir aplicando las reglas estatales cuando existan circunstancias familiares/discapacidad.

## 3. Inventario de las 13 deducciones

1. **Nacimiento/adopción o acogimiento familiar de menor.** 150 € en declaración individual de cada progenitor; 300 € en conjunta; 300 € para progenitor/a de familia monoparental. El acogimiento debe ser simple o permanente, acordado conforme a la Ley 14/2010. La deducción por adopción es incompatible con la de acogimiento para el mismo menor.
2. **Contribuyentes viudos en 2023, 2024 o 2025.** 150 € general; 300 € si tiene uno o más descendientes a cargo que generen mínimo por descendientes. Se aplica en el año de viudedad y los dos ejercicios siguientes. Los viudos de 2023 y 2024 aún pueden aplicarla en 2025; los de 2025 podrán en 2026 y 2027. Debe informarse año de viudedad en casilla 1936 del Anexo B.5.
3. **Alquiler de vivienda habitual.** 10 % de rentas. Máximo 500 € individual / 1.000 € conjunta si el contribuyente tiene 35 años o menos, ha estado en paro ≥183 días, tiene discapacidad ≥65 %, o es viudo/a ≥65 años. Para familia numerosa o monoparental, 10 % con máximo 1.000 €. Base general + ahorro menos mínimo personal/familiar ≤30.000 € individual / 45.000 € conjunta. NIF arrendador; contrato y justificantes; una sola aplicación por contribuyente aunque concurran varias causas; límite total de una vivienda 1.000 € (1.200 € en alquiler víctima de violencia machista, si procede). Anexo B.11, casilla 1130.
4. **Rehabilitación de vivienda habitual.** 1,5 % de cantidades satisfechas por rehabilitación de vivienda habitual; base máxima 9.040 € anuales. No confundir con adquisición ordinaria ni con obras que no cumplan la definición fiscal estatal de rehabilitación.
5. **Intereses de préstamos para estudios de máster y doctorado.** Deducción del importe de los intereses pagados durante el ejercicio por préstamos concedidos a través de la Agencia de Gestión de Ayudas Universitarias y de Investigación para financiar estudios de máster y doctorado. Exige justificar el préstamo y los intereses; consignar identificador del préstamo en casilla 1928 del Anexo B.5.
6. **Donativos a entidades que fomentan el uso del catalán u occitano.** 15 % de donaciones al Institut d'Estudis Catalans, Institut d'Estudis Aranesi-Acadèmia Aranesa de la Llengua Occitana y entidades sin ánimo de lucro, sindicales/empresariales o corporaciones profesionales incluidas en el censo oficial de entidades que fomentan estas lenguas. Límite 10 % de cuota íntegra autonómica. Las entidades remiten a ATC la relación de donantes e importes.
7. **Donativos a entidades de investigación científica, desarrollo e innovación tecnológica.** 30 % de donaciones a universidades catalanas, institutos universitarios/centros de investigación adscritos y centros promovidos o participados por la Generalitat con fines de I+D+i. Límite 10 % de cuota íntegra autonómica. La suma de esta deducción y la estatal por donativos no puede exceder del 100 % del importe de donación; certificados y comunicación anual de entidades a ATC.
8. **Donativos ambientales y custodia del territorio.** 15 % de donaciones a fundaciones/asociaciones incluidas en el censo de entidades ambientales vinculadas a ecología, protección/mejora del medio ambiente y custodia del territorio. Límite 5 % de cuota íntegra autonómica; justificantes y comunicación anual de entidad a ATC.
9. **Inversión de ángel inversor en nuevas sociedades.** 40 % de cantidades invertidas en constitución/ampliación de capital; máximo 12.000 €. 50 % y máximo 12.000 € para sociedades creadas/participadas por universidades o centros de investigación. Participación familiar hasta tercer grado ≤35 %; sociedad SA/SL/SAL/SLL con domicilio social y fiscal catalán, actividad económica, al menos un empleado a jornada completa y facturación anual ≤1 millón. En ampliación, entidad constituida dentro de los tres años anteriores y no cotizada. Inversor no puede ejercer funciones ejecutivas ni dirección ni mantener relación laboral. Escritura pública; mantenimiento de participación y requisitos durante tres años. Anexo B.11, casilla 1136.
10. **Deducción por obligación de declarar por tener más de un pagador.** Importe igual a la diferencia positiva entre cuota íntegra autonómica [0546] y cuota íntegra estatal [0545]. Solo contribuyentes con rendimientos íntegros del trabajo entre 15.876 y 22.000 € de más de un pagador, obligados a declarar por esta circunstancia (segundo y restantes pagadores >1.500 €). Excluye pensionistas con retención especial modelo 146 y supuestos de otras rentas incompatibles: capital mobiliario/ganancias con retención >1.600 €, imputaciones/subvenciones/ganancias no sujetas >1.000 €, rendimientos inmobiliarios, actividades económicas o ganancias no sometidas a retención. No es una deducción porcentual; es un mecanismo para evitar que la obligación de declarar por varios pagadores genere cuota autonómica superior a la estatal.
11. **Alquiler de vivienda habitual para víctimas de violencia machista.** 20 % de rentas, máximo 1.000 €; 25 % y máximo 1.200 € si discapacidad ≥65 % o hijo menor a cargo con mínimo por descendientes. Acreditación conforme a Ley 5/2008, titularidad del contrato y base general + ahorro menos mínimo ≤30.000 €. Aplicable como máximo tres ejercicios consecutivos. Anexo B.15, casilla 2213; casilla autonómica 2002.
12. **Inversión en sociedades cooperativas agrarias y de vivienda.** 20 % de aportaciones de capital obligatorias/voluntarias efectivamente desembolsadas, máximo 3.000 € por contribuyente. Socio no temporal, voto ≤25 %, cooperativa inscrita en Registro de Cooperativas de Cataluña como agraria o de vivienda; excluye cooperativas de vivienda turística/corta duración. Aportaciones mantenidas cinco años y certificado cooperativa. Exceso por falta de cuota puede compensarse en ejercicios futuros. Anexo B.14, casilla 2172; casilla autonómica 2003.
13. **Tramo autonómico de deducción transitoria por inversión en vivienda habitual.** Para quienes mantienen derecho a la deducción estatal transitoria (DT 18.ª LIRPF): 7,5 % general; 15 % por obras de adecuación de vivienda por discapacidad. Para adquisiciones/construcciones antes del 30-7-2011, tipo autonómico incrementado al 9 % si ≤32 años, desempleo ≥183 días, discapacidad ≥65 % o unidad familiar con al menos un hijo; base general + ahorro menos mínimo ≤30.000 €. No se aplica a nuevas adquisiciones fuera del régimen transitorio.

## 4. Incompatibilidades y dependencias críticas

- Nacimiento/adopción/acogimiento: adopción incompatible con acogimiento por el mismo menor.
- Alquiler general y alquiler víctima de violencia machista: debe evitarse duplicidad de una misma vivienda; el límite de vivienda y el límite individual son distintos.
- Donaciones: límites porcentuales sobre cuota autonómica; las entidades comunican a ATC el donante e importe en plazo anual.
- Inversión ángel: porcentaje familiar, tipo societario, empleo, facturación, ausencia de vinculación laboral y permanencia durante tres años.
- Cooperativas: derecho de voto ≤25 %, inscripción, mantenimiento cinco años, saldo pendiente y orden de aplicación posterior al resto de deducciones.
- Múltiples pagadores: cálculo depende de ambas cuotas íntegras (estatal/autonómica) y de verificar la obligación de declarar por la causa concreta; no se puede deducir a partir del salario bruto aislado.
- Tramo transitorio de vivienda: requiere historial de adquisición/financiación y régimen transitorio, no un simple importe pagado durante 2025.

## 5. Casillas oficiales Modelo 100 2025 (Anexo B.5)

| Deducción | Casilla |
|---|---:|
| Nacimiento/adopción/acogimiento | 1000 |
| Donativos catalán/occitano | 1001 |
| Donativos investigación/I+D+i | 1002 |
| Alquiler vivienda habitual | 1003 (Anexo B.11, 1130) |
| Intereses préstamo máster/doctorado | 1004; identificador préstamo 1928 |
| Viudedad | 1005; año de viudedad 1936 |
| Rehabilitación vivienda habitual | 1006 |
| Donativos medio ambiente/patrimonio natural/custodia | 1007 |
| Inversión ángel | 1008 (Anexo B.11, 1136) |
| Obligación de declarar por más de un pagador | 0824 |
| Alquiler víctima violencia machista | 2002 (Anexo B.15, 2213) |
| Inversión en cooperativas agrarias/vivienda | 2003 (Anexo B.14, 2172) |
| Importe generado en 2025 para cooperativas | 2004 |
| Tramo transitorio de vivienda y otros supuestos sin casilla propia | 1009 (Otras deducciones) |
| Total autonómico | 0564 = suma [1000] a [1009] + [0824] + [2002] + [2003] |

Los importes generados por cooperativas con derecho a ejercicios siguientes se informan en casilla 2005. No debe mezclarse la casilla de importe generado con la de importe aplicado.

## 6. Estado de implementación

- Escala autonómica 2025: incorporada en Básica y Premium; coincide con la escala nueva del Decreto-ley 5/2025, vigente desde 1-1-2025.
- Mínimo personal 5.550 €: correcto para el supuesto básico y coincide con el art. 611-2 del Código tributario de Cataluña.
- Deducciones autonómicas: 0 de 13 implementadas en Básica y Premium.
- Suite de regresión común: la última ejecución de GitHub Actions completó 70/70 pruebas correctas y 0 fallos en Node 22.

No se ha desplegado ningún cambio en producción ni se ha actualizado la función activa de Supabase. Todo el trabajo queda en la rama aislada.


## 7. Contraste directo de escala y cobertura

El índice oficial AEAT confirma 13 deducciones autonómicas. La escala 2025 coincide en ambos motores con el art. 611-1 del Código tributario catalán: 9,5 % hasta 12.500 €, 12,5 % hasta 22.000 €, 16 % hasta 33.000 €, 19 % hasta 53.000 €, 21,5 % hasta 90.000 €, 23,5 % hasta 120.000 €, 24,5 % hasta 175.000 € y 25,5 % en adelante. Esta escala se aplica desde 1-1-2025 por la modificación del Decreto-ley 5/2025; no debe usarse la tabla 2024.

El mínimo personal de 5.550 € es el mínimo general aplicable a 18–64 años. Los mínimos familiares y de discapacidad siguen las reglas estatales y no están completos en el motor general. Las deducciones por múltiples pagadores, inversión ángel, cooperativas, vivienda transitoria y víctima de violencia machista necesitan datos y controles especiales; no deben reducirse a porcentajes simples sobre el salario.

Fuentes:
- Índice AEAT de 13 deducciones: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-cataluna.html
- Escala oficial Cataluña 2025: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c15-calculo-impuesto-determinacion-cuotas-integras/gravamen-base-liquidable-general/gravamen-autonomico/comunidad-autonoma-cataluna.html
- Decreto-ley 5/2025, de 25 de marzo: https://www.boe.es/diario_boe/txt.php?id=BOE-A-2025-10270
- Modelo 100 2025, Anexo B.5, casillas 0824, 1000–1009 y 2002–2005: https://www.boe.es/buscar/pdf/2026/BOE-A-2026-7041-consolidado.pdf
