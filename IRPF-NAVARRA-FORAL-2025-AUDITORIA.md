# Auditoría foral IRPF 2025 — Comunidad Foral de Navarra

Estado: auditoría de arquitectura y parámetros del régimen foral navarro. Navarra no es una CCAA de régimen común a efectos de Modelo 100: aplica su propio Texto Refundido de IRPF, tarifa, mínimos/deducciones, modelos y autoliquidación. No se debe incorporar como una región ordinaria en la Edge Function común de Modelo 100.

## 1. Fuentes oficiales 2025

- Hacienda Foral de Navarra, Manual teórico IRPF campaña 2025 (actualizado 2-2-2026): https://www.navarra.es/documents/48192/35409067/Manual%2Bte%C3%B3rico%2Bde%2Bla%2Bcampa%C3%B1a%2Bde%2B2025.pdf/c9e11ce5-ae6f-eb9a-040b-265f1f040525
- Gobierno de Navarra, Texto Refundido de la Ley Foral del IRPF (DFL 4/2008, texto consolidado): https://www.navarra.es/es/web/normativa-hacienda/-/texto-refundido-de-la-ley-foral-del-impuesto-sobre-la-renta-de-las-personas-f%C3%ADsicas-dfl-4/2008-de-2-de-junio-
- Ley Foral 20/2024, de 26 de diciembre, medidas tributarias con efectos en 2025: https://bon.navarra.es/
- Ley Foral 17/2025, de 22 de diciembre, modificaciones tributarias con efectos diferenciados 2025/2026: https://bon.navarra.es/
- Convenio Económico Estado–Navarra, Ley 28/1990: https://www.boe.es/buscar/act.php?id=BOE-A-1990-31117

## 2. Arquitectura y competencia

- La residencia habitual en Navarra determina la sujeción a la Hacienda Foral de Navarra conforme al Convenio Económico; la residencia se determina por permanencia, centro principal de intereses y última residencia declarada, en ese orden.
- Navarra tiene su propio modelo/autoliquidación foral y propuesta de autoliquidación. No se emplean las casillas estatales del Modelo 100 ni la división de cuota íntegra estatal/autonómica.
- En declaración conjunta se determinan las bases de cada miembro y la cuota íntegra conjunta es la suma de las cuotas individuales; hay compensaciones obligatorias entre miembros y una modalidad de conjunta especial por fallecimiento durante el ejercicio.
- La obligación de declarar se rige por los límites navarros: con carácter general, existe obligación para quien obtenga rentas sujetas no exentas; la exoneración para rentas exclusivamente salariales es distinta de la estatal y el Manual 2025 fija el umbral general en 14.500 €.

## 3. Tarifa general 2025

La tarifa de la base liquidable general para 2025 es la misma que en 2024, ya deflactada en un 3 % conforme a la Ley Foral 22/2023:

| Base liquidable hasta | Tipo marginal |
|---:|---:|
| 4.458 € | 13,00 % |
| 10.030 € | 22,00 % |
| 21.175 € | 25,00 % |
| 35.663 € | 28,00 % |
| 51.266 € | 36,50 % |
| 66.869 € | 41,50 % |
| 89.159 € | 44,00 % |
| 139.310 € | 47,00 % |
| 195.034 € | 49,00 % |
| 334.344 € | 50,50 % |
| En adelante | 52,00 % |

La base liquidable especial del ahorro tiene una escala propia (no debe reutilizarse la escala estatal del ahorro). La tarifa general y la del ahorro deben implementarse separadamente.

## 4. Deducciones personales/familiares y cuota

Navarra no utiliza los mínimos estatales del IRPF común; aplica deducciones de cuota por mínimo personal y familiar:
- Mínimo personal general: 1.084 €.
- Contribuyente ≥65 años: 1.752 € en la modalidad especial de unidad monoparental conjunta; el importe general y los incrementos de edad/discapacidad se determinan por las circunstancias y modalidad de tributación.
- En el supuesto especial de progenitor/a de unidad familiar monoparental sin convivencia con el otro progenitor: 1.752 € general; 2.016 € si ≥65 años; 2.337 € si ≥75; 2.518 € con discapacidad 33–64 %; 4.509 € con discapacidad ≥65 %, con combinaciones edad/discapacidad y un incremento adicional de 150 € si rentas, incluidas exentas, ≤30.000 €.
- Mínimos familiares por descendientes: el Manual 2025 contempla, entre otros, 483 € por primer descendiente y 512 € por segundo, con reglas de edad, discapacidad, convivencia, rentas, prorrateo y tributación conjunta.
- Los mínimos familiares de descendientes/ascendientes, la deducción por familiares considerados personas asistidas y los límites por unidad familiar tienen reglas navarras propias; no se debe trasladar la tabla estatal.

## 5. Deducciones principales de cuota 2025

El Manual 2025 enumera las siguientes familias de deducciones, con condiciones, límites y arrastres propios:

1. Deducciones personales y familiares (mínimo personal, descendientes, ascendientes, discapacidad y situaciones de dependencia).
2. Deducción por familiares considerados personas asistidas.
3. Deducción por alquiler de vivienda habitual: 15 % de las rentas satisfechas; límites de renta excluida exenta de 30.000 € individual / 60.000 € conjunta y esfuerzo de alquiler superior al 10 % de las rentas; contrato registrado en el Registro de Contratos de Arrendamiento de Vivienda de Navarra.
4. Deducción por inversión en vivienda habitual: desaparece para nuevas inversiones desde 1-1-2018, pero subsisten regímenes transitorios. En individual, límite de renta para regímenes transitorios 24.000 € general, 27.000 € con uno/dos descendientes, 30.000 € con tres o más descendientes o familia numerosa/monoparental; conjunta 48.000/54.000/60.000 €. Los límites aumentan por discapacidad. Base anual máxima 7.000 € individual / 15.000 € conjunta; base acumulada 120.000/240.000 €.
5. Deducciones por donativos.
6. Deducción por cuotas sindicales.
7. Deducción por cuotas y aportaciones a partidos políticos.
8. Deducción por inversión en entidades calificadas como emprendedoras.
9. Deducción por participación de las personas trabajadoras en el capital de la empresa.
10. Deducción por inversiones en instalaciones de energías renovables.
11. Deducción por inversión en vehículos eléctricos o híbridos enchufables.
12. Deducción por inversión en sistemas de recarga.
13. Deducciones en actividades empresariales y profesionales, con límites propios sobre cuota líquida.
14. Deducción por trabajo.
15. Deducción por ejercicio de determinadas actividades empresariales o profesionales.

### Novedades relevantes del ejercicio 2025

- Arrendamiento de vivienda: reducción general del 50 % sobre rendimiento neto positivo en zonas de mercado residencial tensionado; 90 % en arrendamientos intermediados por NASUVINSA en esas zonas, siempre que el contrato esté inscrito en el Registro de Contratos de Arrendamiento de Vivienda de Navarra a devengo.
- Zonas tensionadas declaradas en 2025: Pamplona, Tudela, Valle de Egüés, Burlada, Barañáin, Zizur Mayor, Estella-Lizarra, Aranguren, Berriozar, Tafalla, Ansoáin, Villava, Corella, Valle de Elorz, Cintruénigo, Baztan, Alsasua, Huarte, Berrioplano, San Adrián y Peralta.
- Estimación directa especial: umbral de cifra de negocios para determinadas actividades agrarias, ganaderas, forestales o pesqueras elevado a 350.000 €; existe plazo extraordinario de renuncia en enero de 2025 para quienes superaban 300.000 € pero no 350.000 € en 2024.
- Indemnizaciones de seguros agrarios por compensación de pérdidas de ingresos percibidas en 2025: opción de imputarlas en 2025 o 2026; la opción se ejercita en la autoliquidación 2025.
- Energías renovables y sistemas de recarga: se exige informe del órgano competente en energía; los puntos de recarga de potencia superior a 22 kW aplican porcentaje incrementado del 20 %; bases máximas específicas: 5.000 € potencia normal, 25.000 € alta potencia hasta 50 kW y 200.000 € alta potencia superior a 50 kW.
- Vehículos eléctricos: se suprime la deducción por bicicletas de pedaleo asistido; base máxima para turismos M1 y furgonetas/camiones ligeros N1 elevada a 35.000 €; permanencia en patrimonio cinco años y reglas específicas para contratos de financiación flexible/multiopción.
- Deducciones por pensiones de viudedad y jubilación contributivas: cuantías actualizadas para 2025 (umbrales de 14.490 € y 28.980 € en los supuestos recogidos en el art. 68 TRIRPF).
- La Ley Foral 17/2025, de 22 de diciembre, modifica diversos apartados con efectos distintos: algunos desde 1-1-2025 y otros desde 1-1-2026. No se deben aplicar retroactivamente a 2025 las modificaciones con entrada en vigor 2026.

## 6. Modelo y casillas

Navarra no utiliza el Modelo 100 estatal. La autoliquidación navarra se presenta en los modelos, plataforma y propuesta de autoliquidación de Hacienda Foral. El motor deberá:
- Obtener los campos y códigos de la autoliquidación foral vigente del ejercicio 2025.
- Separar base general y parte especial del ahorro.
- Calcular la cuota general con la tarifa navarra y la cuota del ahorro con su escala propia.
- Aplicar deducciones personales/familiares y de cuota conforme a los límites forales.
- Gestionar tributación individual, conjunta y conjunta especial por fallecimiento; compensaciones entre miembros; arrastres de deducciones; y pérdida del derecho con intereses.
- No asignar casillas del Modelo 100 común a los datos navarros.

## 7. Decisión de arquitectura para ITPANDALUCIA

- Mantener Navarra fuera del selector de las 15 CCAA de régimen común.
- No enviar declaraciones navarras a la Edge Function de Modelo 100 común.
- Crear en una fase separada un motor navarro independiente (por ejemplo, navarra-2025), con tarifa general/ahorro, mínimos personales/familiares, deducciones, límites, compensaciones y formulario propio.
- Incorporar versionado por ejercicio y por fecha de entrada en vigor de cada Ley Foral.
- Contrastar cada resultado con ejemplos del Manual 2025 y con la autoliquidación/propuesta oficial de Hacienda Foral.

## 8. Estado de implementación

- Navarra: 0 motor foral implementado en la rama común.
- La tarifa y deducciones navarras no se han incorporado al Modelo 100 estatal.
- Se requiere una fase de desarrollo foral separada, con validación integral del formulario y simulador de Hacienda Foral.


## 9. Contraste oficial de tarifa y obligación de declarar

La tarifa general navarra de 2025 coincide con la tabla del Manual teórico 2025 y el Presupuesto de Beneficios Fiscales 2025: 13 %, 22 %, 25 %, 28 %, 36,5 %, 41,5 %, 44 %, 47 %, 49 %, 50,5 % y 52 % con los umbrales de 4.458 €, 10.030 €, 21.175 €, 35.663 €, 51.266 €, 66.869 €, 89.159 €, 139.310 €, 195.034 € y 334.344 €. La obligación de declarar por rendimientos del trabajo exclusivamente usa el umbral de 14.500 € íntegros anuales en 2025; el aumento a 17.000 € del Reglamento entra en vigor en 2026 y no se debe anticipar.

Fuentes:
- Manual teórico Hacienda Foral Navarra, campaña 2025: https://www.navarra.es/documents/48192/35409067/Manual%2Bte%C3%B3rico%2Bde%2Bla%2Bcampa%C3%B1a%2Bde%2B2025.pdf/c9e11ce5-ae6f-eb9a-040b-265f1f040525
- Presupuesto de beneficios fiscales Navarra 2025, tarifa general: https://www.navarra.es/documents/48192/23311040/Presupuesto%2Bbeneficios%2Bfiscales%2B2025.pdf
- Orden Foral 24/2026, de 13 de marzo, modelos IRPF 2025 y obligación de declarar: https://www.navarra.es/es/web/normativa-hacienda/-/normas-declaraci%C3%B3n-y-presentaci%C3%B3n-electr%C3%B3nica-irpf-2025-of-24/2026-de-13-de-marzo-2
- Texto Refundido de la Ley Foral IRPF (DFL 4/2008): https://www.navarra.es/es/web/normativa-hacienda/-/texto-refundido-de-la-ley-foral-del-impuesto-sobre-la-renta-de-las-personas-f%C3%ADsicas-dfl-4/2008-de-2-de-junio-
