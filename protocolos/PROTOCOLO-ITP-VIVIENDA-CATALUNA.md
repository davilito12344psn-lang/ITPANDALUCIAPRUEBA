# Protocolo autonómico — ITP vivienda usada · Cataluña

**Estado:** desarrollo en rama aislada · **Objetivo:** 95 % · **Versión:** 1.0 · **Fecha de corte normativa:** 11-12-2026  
**Rama:** `work/cataluna-itp-housing-v1`

## 1. Alcance y reglas de trabajo

Desarrollo exclusivo del ITP de vivienda usada en Cataluña, modalidad TPO. Se sigue el protocolo de las demás CCAA: investigación oficial, matriz normativa por fecha de devengo, motor fiscal independiente por territorio, integración en el simulador común, pruebas unitarias/regresión, revisión de seguridad, documentación y despliegue únicamente tras validación del coordinador.

No modificar el cálculo de otras comunidades. No desplegar ni fusionar en `main` durante esta fase. La calculadora gratuita seguirá siendo orientativa y el cálculo Premium se ejecutará en servidor, sujeto a las autorizaciones existentes.

## 2. Fuentes oficiales que gobiernan la implementación

- ATC — tarifas y tipos: https://atc.gencat.cat/es/tributs/itpajd/tpo/tarifes-tipus/
- ATC — bonificaciones: https://atc.gencat.cat/es/tributs/itpajd/tpo/bonificacions
- ATC — compraventa de inmuebles, distinción TPO/IVA/AJD y modelo 600: https://atc.gencat.cat/es/tributs/itpajd/operacions/immobles/compravenda-immobles/
- Decreto legislativo 1/2024, de 12 de marzo, libro sexto del Código tributario de Cataluña: https://www.boe.es/diario_boe/txt.php?id=BOE-A-2024-6951
- DOGC / Resolución PRE/415/2026, de 18 de febrero: lista inicial de municipios rurales publicada el 24-02-2026.
- DOGC / Resolución PRE/3375/2026, de 18 de septiembre: municipios incorporados al régimen especial, publicada el 29-09-2026. La ATC actualizó su página de tarifas para reflejar ambos listados; el motor debe versionar ambos catálogos y fechas.
- ATC: https://atc.gencat.cat/ca/tributs/itpajd/tpo/tarifes-tipus/ (versión catalana actualizada, incluye detalle de TGT/TEH y Resolución PRE/3375/2026).
- Resoluciones de la DGTJ 1/2025 y 2/2025 sobre la determinación de la última declaración IRPF.
- Resolución 3/2025, modificada por Resolución 2/2026, y Resolución 5/2026 DGTJ para gran tenedor/edificios completos.

La ATC es la fuente operativa principal. Las normas y resoluciones prevalecen sobre resúmenes o fuentes privadas. Cada regla debe conservar fecha inicial/final de vigencia y referencia.

## 3. Modalidad y base imponible

- Vivienda usada transmitida por particular: TPO, modelo 600.
- Operación sujeta a IVA: no calcular TPO como si fuera vivienda usada; determinar AJD y derivar a su regla específica.
- La base se determina conforme a la normativa estatal del valor de referencia: como regla general, mayor entre valor de referencia y valor declarado/precio pactado, con tratamiento legal específico cuando no exista valor de referencia. No sustituir automáticamente la regla legal por una estimación de mercado.
- En compras parciales, la tarifa progresiva se determina con el valor total del inmueble y la cuota se prorratea según participación adquirida. Para calcular la cuota del porcentaje adquirido, usar el tipo medio redondeado conforme al ejemplo ATC (700.000 € → cuota íntegra 71.000 €, tipo medio operativo 10,1430 %; 50 % adquirido → 35.500,50 €). No aplicar la escala progresiva únicamente al porcentaje adquirido.
- La nuda propiedad, usufructo, consolidaciones, permutas, adjudicaciones y operaciones mixtas se identifican y derivan a revisión si no está modelada la regla exacta.

## 4. Tarifas TPO

### 4.1 General TUB / TRT / TAM

Para hechos imponibles desde 27-06-2025:
- Hasta 600.000 €: 10 %.
- 600.000–900.000 €: cuota acumulada 60.000 € y 11 % sobre el exceso.
- 900.000–1.500.000 €: cuota acumulada 93.000 € y 12 % sobre el exceso.
- Más de 1.500.000 €: cuota acumulada 165.000 € y 13 % sobre el exceso.

El tipo medio se obtiene dividiendo la cuota íntegra calculada sobre el valor total por el valor total. Para una adquisición parcial se aplica ese tipo medio a la base correspondiente a la participación.

Régimen anterior: hasta 26-06-2025, 10 % hasta 1.000.000 € y 11 % sobre el exceso. Los devengos históricos anteriores requieren sus tramos históricos propios. No aplicar automáticamente la tarifa vigente a devengos pasados.

### 4.2 Tipo del 20 % TGT / TEH

Desde 27-06-2025:
- TGT: adquisición de vivienda por gran tenedor.
- TEH: adquisición de edificio entero de viviendas.
- El 20 % no debe aplicarse de forma indiscriminada a la parte de locales u otros usos de un edificio mixto.
- La condición de gran tenedor depende del número/superficie y de las zonas de mercado residencial tensionado, según la definición vigente en la fecha del devengo.
- Desde 14-07-2026, comprobar la modificación de cómputo territorial de inmuebles residenciales y las exclusiones vigentes; para devengos previos utilizar la regla temporal anterior.
- La condición se determina antes de la operación. No contar como gran tenedor al adquirente que solo alcanza el umbral como consecuencia de la propia compra.
- Si hay varios compradores con condiciones distintas, separar participaciones y tipos; no aplicar un 20 % general a toda la base. El motor pide recuento de viviendas de plena titularidad, superficie residencial computable, equivalentes de participación en zonas tensionadas (misma zona hasta 13-07-2026; zonas distintas desde 14-07-2026) y confirmación de exclusiones.\n- En TGT sobre edificio completo mixto, 20 % a entidades residenciales y tarifa general a otros usos; el desglose residencial/otros debe sumar el valor fiscal total. Para TGT, valorar los anejos residenciales admisibles (un trastero y hasta dos plazas por vivienda) cuando cumplan los requisitos ATC.
- La adquisición progresiva de todas las viviendas de un edificio puede exigir regularización al completarse la adquisición. No automatizarla sin controlar el historial de transmisiones y plazo.

### 4.3 Tipos reducidos de vivienda habitual

- THP: 7 % para vivienda de protección oficial.
- TUJ: 5 % para adquirente de 35 años o menos en el devengo, con límite de renta de 36.000 €.
- TUF: 5 % para familia numerosa, título/condición acreditada y límite de renta 36.000 €, incrementado en 14.000 € por cada hijo que exceda del mínimo legal.
- TMP: 5 % para familia monoparental, condición acreditada y límite de renta 36.000 €, con incremento de 14.000 € por cada hijo que exceda del mínimo legal para categoría especial.
- TUM: 5 % para discapacidad igual o superior al 65 % del contribuyente o miembro de su unidad familiar, con límite conjunto de 36.000 €.
- TVV: 5 % para víctima de violencia machista, acreditación admitida por Ley 5/2008, necesidad causal de cambio de domicilio y límite de renta de 36.000 €.
- Los beneficios de vivienda habitual exigen ocupación efectiva en 12 meses y residencia continuada de 3 años, salvo excepciones legales. El incumplimiento obliga a complementaria en un mes desde el incumplimiento, con intereses.
- Los tipos personales del 5 % no se acumulan entre sí ni con el rural; cuando concurran varios, determinar la tarifa legalmente aplicable y bloquear el cálculo automático si la compatibilidad no está resuelta.

La última declaración IRPF es la presentada o que se habría podido presentar antes del devengo. Una declaración presentada después del devengo no se convierte retroactivamente en la última declaración por haberse presentado dentro de plazo.

### 4.4 Rural TMR / TEA

Para hechos imponibles desde 20-08-2025 hasta 16-07-2029:
- TMR: 4 %.
- TEA: 3 % para municipio rural de atención especial.
- Aplicar únicamente con municipio/núcleo confirmado en el listado oficial vigente en el devengo (Resolución PRE/415/2026 desde 24-02-2026).
- Artesa de Segre y Tremp son de aplicación parcial: solo núcleos agregados concretos, nunca la capital municipal.
- Requisitos: unidad familiar con hijos de hasta 16 años escolarizados en el municipio rural o centro adscrito; no se exige escolarización a menores de 3 años; renta computable de la unidad familiar ≤36.000 €; destino a vivienda habitual; ocupación en 12 meses y residencia de 3 años, salvo excepciones.
- No inferir elegibilidad rural por provincia, población o código postal. Si no se dispone de catálogo oficial versionado, el motor debe exigir revisión y no conceder automáticamente el 3/4 %.

### 4.5 Rehabilitación rural TRR / TRA

- TRR: 4 %; TRA: 3 % para municipios rurales de atención especial.
- Vivienda construida antes del 01-01-1970.
- Municipio/núcleo conforme al catálogo rural oficial aplicable a fecha de devengo.
- Renta computable de unidad familiar ≤36.000 €.
- Obras de rehabilitación con reconstrucción de estructuras/fachadas/cubiertas u otras partes análogas y coste superior al 25 % del precio de adquisición (si se adquirió en los dos años anteriores al inicio) o, en su defecto, del valor de mercado al inicio de las obras.
- Destino a vivienda habitual; adquisición de nuda propiedad excluida.
- Verificar plazos y documentación de obra. No conceder automáticamente si faltan presupuestos, facturas, antigüedad o valoración.

## 5. Bonificaciones y supuestos especiales

La matriz debe contemplar, cuando corresponda, las bonificaciones ATC TPO de promotores públicos/sociales, sociedades inmobiliarias/REIT y sociedades laborales, pero no mezclarlas con el caso ordinario de una persona física comprando vivienda para sí. La bonificación de empresa inmobiliaria del código 440 está derogada para devengos desde 27-03-2025.

No modelar bonificación sin comprobar beneficiario, destino, mantenimiento y plazo. Las bonificaciones condicionadas se marcan como provisionales y deben generar aviso de regularización.

## 6. Datos que debe recoger el simulador

- Fecha de devengo.
- Naturaleza y uso del inmueble; vivienda urbana/rústica, VPO, edificio completo o parte.
- Vendedor particular/empresario y si hay IVA.
- Precio pactado, valor declarado y valor de referencia (o circunstancia de inexistencia).
- Valor total fiscal del inmueble, porcentaje adquirido y derecho adquirido (pleno dominio/usufructo/nuda propiedad).
- Municipio y, cuando proceda, núcleo agregado.
- Vivienda habitual, fecha de ocupación prevista y compromiso de permanencia.
- Edad de cada adquirente; número y situación de compradores.
- Perfil familiar: familia numerosa/monoparental, discapacidad ≥65 %, víctima de violencia machista.
- Renta computable correcta y ejercicio de la última declaración IRPF presentada o que se podía presentar antes del devengo; si se usa el ejercicio anterior, confirmación de que se presentó antes de la transmisión; confirmación expresa de criterio DGTJ 1/2025 y 2/2025.
- Para rural: hijos, edades, escolarización/centro adscrito y categoría municipal.
- Para rehabilitación: año de construcción, tipo de obra, coste y valor de referencia de comparación.
- Para gran tenedor: inmuebles urbanos residenciales, superficie catastral residencial, titularidades, zonas tensionadas y vivienda habitual excluida.
- Para edificio entero: número de viviendas, usos mixtos, locales, plazas y anexos.

## 7. Arquitectura y seguridad

- La selección Cataluña se resuelve en servidor con identificador `cataluna`; no confiar en el tipo enviado por el navegador.
- El frontend solo recoge datos y presenta resultado. El cálculo definitivo Premium permanece en Edge Function.
- Mantener autenticación, entitlement `itp_vivienda`, MFA AAL2 para administradores, CORS limitado al dominio, validación de JSON y límites de cuerpo.
- Validar tipos, rangos, fechas ISO, porcentajes y coherencia de valores; rechazar NaN, negativos, exceso de magnitud y combinaciones incompatibles.
- No incorporar claves secretas al cliente.
- No alterar resultados ni reglas de otras CCAA.

## 8. Pruebas obligatorias

Casos mínimos:
1. General 600.000 € → 60.000 €.
2. General 700.000 € → 71.000 €; tipo medio 10,142857… %.
3. General 900.000 € → 93.000 €.
4. General 1.500.000 € → 165.000 €.
5. General 1.600.000 € → 178.000 €.
6. Compra del 50 % de inmueble de 700.000 €: cuota 35.500 € (si se calcula con el tipo medio correcto).
7. Joven 35 años con renta admisible → 5 %; 36 años → general.
8. Joven con renta superior a 36.000 € → general.
9. VPO → 7 %.
10. Familia numerosa/monoparental con renta límite e incremento por hijos; justo por encima del límite → general.
11. Discapacidad 64 % → no; 65 % → puede cumplir si resto requisitos.
12. Víctima de violencia machista sin nexo causal del cambio → no; con prueba y requisitos → 5 %.
13. Rural 4/3 % solo tras validar lista, escolarización y renta.
14. Artesa de Segre/Tremp capital excluidos y núcleo agregado elegible solo si listado lo confirma.
15. Rehabilitación: anterior a 1970 y obra >25 %; obra igual o inferior a 25 % → no.
16. Gran tenedor y edificio completo al 20 %; separar usos mixtos y cotitulares.
17. Devengo anterior a 27-06-2025 usa escala histórica.
18. IVA/primera entrega no se procesa como TPO.
19. Datos inválidos y combinaciones ambiguas devuelven error controlado.
20. Regresión de todas las CCAA sin variación de resultados.

## 9. Criterio del 95 %

Se considera alcanzado solo cuando estén terminados y comprobados:
- investigación y matriz de fuentes/fechas;
- reglas de cálculo generales y reducidas implementadas;
- integración UI/API y validación servidor;
- catálogo rural oficial versionado o bloqueo seguro de los casos no catalogados;
- suite de pruebas automatizadas y regresión;
- revisión de casos límite, redondeo, copropiedad, valor total y fechas;
- documentación de limitaciones y pendientes;
- revisión de despliegue en rama de trabajo.

No equivale a despliegue público. La fusión en main y publicación requieren revisión/orden del coordinador. Los casos con interpretación o documentación no resuelta deben bloquearse con mensaje claro, nunca estimarse como beneficio concedido.


## 10. Registro de implementación (11-12-2026)

**Rama de trabajo:** `work/cataluna-itp-housing-v1`  
**Estado real:** implementación inicial aislada; todavía no está publicada ni integrada en `main`.

Hecho en esta rama:
- Motor Premium independiente `cataluna-itp.ts`, invocado desde la Edge Function común solo cuando `region=cataluna`.
- Escala general progresiva con cálculo sobre valor total y prorrateo a la participación.
- Tipos personales modelados: TUJ, TUF, TMP, TUM, TVV y THP, con validaciones/confirmaciones disponibles y motivos explicativos.
- TGT y TEH contemplados con controles conservadores; edificios de usos mixtos se bloquean si no se separan las bases.
- Fecha, base y porcentajes validados; fechas imposibles, bases incoherentes y participaciones fuera de rango rechazadas.
- Formulario Premium ampliado para documentación de VPO, discapacidad, violencia machista, residencia, derecho adquirido, participación gran tenedor, rural y rehabilitación.
- Calculadora gratuita mantiene tarifa general catalana y advierte que no calcula automáticamente beneficios personales/rurales.
- Protocolo y workflow de regresión propios añadidos.

Pendiente antes del 95 %:
1. Completar e integrar el catálogo oficial versionado de municipios rurales: Resolución PRE/415/2026 (24-02-2026) y Resolución PRE/3375/2026 (29-09-2026), más núcleos parciales de Artesa de Segre/Tremp; hasta entonces TMR/TEA/TRR/TRA se bloquean deliberadamente.
2. Cerrar todos los casos de rehabilitación rural, antigüedad, definición de obra, base de comparación y plazos de ejecución.
3. Ampliar verificación de gran tenedor con datos estructurados, zonas tensionadas y regla temporal de 14-07-2026; revisar el cálculo por participaciones.
4. Resolver y documentar excepciones de TEH, edificios mixtos, adquisición progresiva y supuestos de promotores públicos/sociales.
5. Revisar la regla completa de base imponible y valores de referencia para cada tipo de derecho y operación especial.
6. Mantener en verde las pruebas Deno, comprobación de tipos de la Edge Function integrada, pruebas de conexión de UI y sintaxis de scripts; falta prueba visual de navegador y regresión global de las demás CCAA.
7. Validar visualmente el formulario y revisar la accesibilidad/mensajes de bloqueo.
8. Revisión final de despliegue, publicación y comprobación en producción (solo tras autorización del coordinador).

**No declarar el 95 % ni desplegar** hasta cerrar los puntos que afectan al resultado fiscal y obtener las pruebas verdes. La existencia de una rama y de código no equivale a publicación.


## 11. Avance técnico actualizado

Implementación adicional en la rama:
- Tarifas generales históricas por periodo: 8 % (01-07-2010 a 31-07-2013), 10 % (01-08-2013 a 30-03-2017), 10/11 % (31-03-2017 a 26-06-2025) y escala progresiva actual desde 27-06-2025. Devengos anteriores a 01-07-2010 se derivan a revisión.
- Tipo medio para compras parciales redondeado conforme al ejemplo operativo de ATC.
- Tipos personales requieren ejercicio IRPF y confirmación de que corresponde a la última declaración aplicable antes del devengo.
- TGT valida umbrales declarados, cambio de regla de zonas tensionadas del 14-07-2026 y exclusiones; los casos mixtos se desglosan.
- TEH calcula el 20 % residencial y la tarifa general sobre otros usos cuando hay un único adquirente y dos o más viviendas; si hay varios adquirentes, aplica TUB general salvo que proceda TGT para la participación de grandes tenedores. Se bloquean los casos con vivienda habitual dentro del edificio hasta separar la vivienda afectada.
- 43 pruebas unitarias Deno y comprobaciones de conexión entre controles HTML y payload cliente-servidor; validación de sintaxis JavaScript y de tipos de la Edge Function integrada en workflow.

**Pendiente crítico:** catálogo rural completo y versionado (PRE/415/2026 + PRE/3375/2026) y automatización completa de TMR/TEA/TRR/TRA. Hasta entonces, el servidor rechaza esos supuestos. También falta la prueba visual de navegador, revisión global de regresión y autorización del coordinador para fusionar/publicar.
