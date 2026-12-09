# Simulador de Extranjería — estado real de tareas

Última actualización: 9 de diciembre de 2026.

## Implementado en el repositorio

### Interfaz y recorridos
- [x] Asistente inicial independiente en `extranjeria-orientador.js`.
- [x] Siete recorridos: residencia y trabajo, familiares, estudios, renovación/modificación, arraigo/circunstancias excepcionales, nacionalidad y otros trámites.
- [x] Preguntas condicionales en el modelo de datos y en el formulario Premium.
- [x] Validación de campos, valores y condiciones también en servidor.
- [x] Pasos y catálogo documental iniciales para cada recorrido.
- [x] Advertencias jurídicas, fuentes oficiales y avisos de alcance orientativo.
- [x] Impresión/guardado PDF del resultado y del expediente.
- [x] Lista de expedientes anteriores y apertura de expedientes guardados.

### Backend y seguridad — código preparado
- [x] Edge Function `extranjeria-premium` con autenticación y comprobación de cuenta Premium.
- [x] Edge Function `legal-review-admin` con comprobación de administrador y MFA AAL2.
- [x] Migraciones para procedimientos, preguntas, condiciones, pasos, documentos, citas, fuentes, eventos, sesiones y estados documentales.
- [x] RLS para separar expedientes y documentos por usuario.
- [x] Vista previa autenticada de borradores, sin permitir iniciar expedientes.
- [x] Bloqueo de publicación si faltan citas verificadas, documentos aprobados, preguntas o pasos.
- [x] Bucket privado separado `immigration-case-documents`, con límite de 10 MB y formatos permitidos.
- [x] Verificación de ruta, tamaño, MIME y firma básica del archivo antes de asociarlo al expediente.
- [x] Adjuntar, abrir con URL firmada temporal y eliminar documentos privados.
- [x] Estados documentales, notas privadas y fechas de caducidad.
- [x] Avisos visuales cuando un documento consta como caducado o vence en 30 días.
- [x] Monitorización manual de huellas de fuentes oficiales; un cambio devuelve las citas relacionadas a revisión.
- [x] Auditoría de seguridad ampliada para el nuevo código.

### Fuentes jurídicas incorporadas como borrador
- [x] Reglamento de Extranjería consolidado, con fecha de consolidación referenciada.
- [x] Real Decreto 316/2026.
- [x] Sentencia del Tribunal Supremo publicada como BOE-A-2026-19632.
- [x] Instrucciones SEM y fuentes de Justicia.
- [x] Referencias iniciales por procedimiento y por documento, todas en estado pendiente de revisión.

Guía de despliegue: [EXTRANJERIA-DESPLIEGUE-SUPABASE.md](EXTRANJERIA-DESPLIEGUE-SUPABASE.md).

## Pendiente antes de considerar el simulador terminado

### Bloqueo técnico: despliegue en Supabase
- [x] Aplicar las 11 migraciones de Extranjería al proyecto Supabase (registradas en el historial remoto).
- [x] Desplegar `extranjeria-premium` (versión 33) y `legal-review-admin` (versión 11).
- [ ] Confirmar que las variables de entorno de Supabase están disponibles para ambas funciones.
- [x] Verificar el bucket privado `immigration-case-documents` (10 MB) y sus políticas de lectura, carga y borrado por propietario.
- [ ] Probar con cuenta Premium, cuenta básica y administrador con MFA AAL2.
- [ ] Ejecutar pruebas de aislamiento RLS: un usuario no debe poder leer, descargar, actualizar ni borrar expedientes o archivos de otro usuario.
- [x] Confirmar compilación/despliegue de GitHub Pages en el último commit comprobado.

### Bloqueo jurídico: revisión profesional
- [ ] Completar para cada cita el artículo/apartado exacto y el extracto literal de la publicación oficial.
- [ ] Cotejar cada extracto con el texto oficial vigente y su huella monitorizada.
- [ ] Verificar las reformas de 2026, disposiciones transitorias, jurisprudencia y criterios administrativos aplicables.
- [ ] Completar las reglas específicas de plazos, tasas, legitimación, lugar de presentación, excepciones y efectos.
- [ ] Revisar el régimen de familiares de españoles frente al régimen comunitario y la reagrupación general.
- [ ] Revisar por separado las modalidades de arraigo y los supuestos de protección internacional.
- [ ] Revisar los plazos de nacionalidad según nacionalidad y circunstancias, continuidad, ausencias, pruebas y dispensas.
- [ ] Aprobar individualmente cada cita y documento; después aprobar y activar cada procedimiento.
- [ ] Mostrar en cada procedimiento su versión jurídica y fecha real de revisión.

### Operación y calidad
- [ ] Programar la monitorización automática de fuentes; actualmente el panel permite ejecutarla manualmente.
- [ ] Añadir avisos/notificaciones de plazos administrativos, requerimientos y vencimientos; los avisos actuales son visuales al abrir el expediente.
- [ ] Añadir edición del expediente guardado y seguimiento de requerimientos, subsanaciones y resoluciones.
- [ ] Completar pruebas funcionales de los siete recorridos y pruebas móviles/accesibilidad.
- [ ] Hacer pruebas de carga, límites de archivos y recuperación ante errores de almacenamiento.
- [ ] Verificar periódicamente enlaces, tasas, formularios y fuentes oficiales.

## Estado de publicación

**No hay procedimientos Premium activados por defecto.** Los procedimientos iniciales se crean como borradores, los documentos y las citas quedan pendientes, y el backend impide activar un procedimiento incompleto o sin cotejo jurídico.

El código ya está en el repositorio, pero no se debe confundir con un despliegue en Supabase. Hasta aplicar las migraciones, desplegar las funciones y realizar la revisión jurídica, el Premium no puede considerarse operativo de extremo a extremo.

## Criterio de finalización

Solo se considerará terminado cuando:
1. Las migraciones y funciones estén desplegadas y verificadas en Supabase.
2. Los siete recorridos hayan pasado pruebas funcionales y de seguridad.
3. Cada documento y cita tenga fundamento oficial vigente y revisión humana registrada.
4. Cada procedimiento aprobado se active expresamente desde el panel jurídico.
5. Se haya verificado el flujo completo de cuenta Premium, expediente, adjuntos privados y PDF.


## Actualización de despliegue real — 9 de diciembre de 2026

Proyecto Supabase: `mlfdqdroqtzptfjbgbjt` (ITP ANDALUCIA, `eu-north-1`).

- [x] Se corrigió el error SQL de la semilla documental: faltaban los valores `sort_order` en 14 registros y había una coma final sobrante.
- [x] Se aplicaron y registraron las 11 migraciones de Extranjería: tablas `ext_*`, preguntas condicionales, catálogo documental, citas en borrador, auditoría y almacenamiento privado.
- [x] Verificadas 7 rutas, 45 preguntas, 28 pasos, 28 documentos, 47 referencias y 8 fuentes.
- [x] Verificado el bucket privado `immigration-case-documents`, con máximo 10 MB y políticas de propietario.
- [x] Desplegada `extranjeria-premium` versión 33 y `legal-review-admin` versión 11, ambas con JWT obligatorio.
- [x] Se endureció `private.ext_is_premium()` para que un perfil administrador no obtenga acceso Premium por esa función sin pasar el control MFA AAL2 específico.
- [x] El control de seguridad de GitHub pasó y GitHub Pages terminó correctamente el despliegue del commit `87da822a69f2db8d62d1a37e942c985b29a7be04`.

### Pendiente de pruebas reales con usuarios
- [ ] Ejecutar pruebas de extremo a extremo con cuenta Premium, cuenta básica y administrador con MFA AAL2.
- [ ] Probar aislamiento RLS y adjuntos con dos usuarios de prueba distintos.
- [ ] Confirmar acceso REST/Data API a las tablas nuevas desde las funciones con JWT de usuario.
- [ ] Revisar avisos de seguridad preexistentes del proyecto: función `public.modelo303_normative_status()` ejecutable por roles cliente y protección de contraseñas filtradas desactivada. No son fallos introducidos por las migraciones de Extranjería.
- [ ] Completar revisión jurídica humana. Los siete procedimientos permanecen en `draft`, desactivados y sin citas/documentos aprobados.

La migración correctiva de permisos se registró como `20261209034249_restrict_ext_premium_helper_to_premium_accounts`.


## Auditoría jurídica y de aceptación — 9 de diciembre de 2026

Auditoría realizada directamente contra el proyecto Supabase `mlfdqdroqtzptfjbgbjt`.

### Estado jurídico real (no confundir contenido sembrado con contenido validado)
- Los siete procedimientos permanecen en `draft` y `enabled=false`.
- Hay 47 citas jurídicas registradas; ninguna tiene extracto literal (`exact_quote`) ni verificación de huella actual (`hash_current=false`, `quote_current=false`). No hay ninguna cita aprobada.
- Hay 28 documentos activos de catálogo; los 28 siguen pendientes de revisión y ninguno está aprobado.
- Hay artículos y referencias aún expresamente marcados como pendientes de identificación. No se puede considerar terminado el control jurídico.
- La disposición adicional vigésima del RD 316/2026 se refiere a un plazo transitorio que terminó el 30/06/2026; no se debe ofrecer como vía de solicitud abierta a fecha 09/12/2026.
- El RD 316/2026 modificó, entre otros, los arts. 97, 126, 130, 132, 172 y 190 del RD 1155/2024. Las guías deben reflejar la redacción consolidada y la sentencia TS BOE-A-2026-19632, no el texto inicial de 2024.

### Seguridad / pruebas
- RLS está habilitado en las tablas principales `ext_*`.
- El bucket `immigration-case-documents` es privado (10 MB). Políticas inspeccionadas: lectura y borrado restringidos a la carpeta del usuario; carga restringida a la carpeta propia y a la función de acceso Premium.
- Esta inspección de políticas no equivale a una prueba de integración entre dos usuarios. No se han ejecutado pruebas E2E autenticadas con dos cuentas de prueba independientes.
- No se ha cargado, descargado ni eliminado ningún documento real o de prueba en Storage.
- No se ha verificado el flujo de cuenta gratuita/Premium/admin MFA con credenciales de prueba. No se deben utilizar expedientes reales para suplir esa prueba.
- La revisión y aprobación jurídica del panel requiere identidad de revisor y MFA AAL2. No se ha simulado ni omitido ese control.

### Resultado de esta auditoría
- [x] Confirmar estado real de los siete procedimientos, citas, documentos y políticas RLS/Storage.
- [x] Contrastar el marco normativo principal con el BOE y las instrucciones oficiales de Migraciones.
- [ ] Completar extractos literales y cotejo de las 47 citas.
- [ ] Revisar individualmente la aplicabilidad y exigibilidad de los 28 documentos.
- [ ] Revisión jurídica final y aprobación por revisor autorizado con MFA AAL2.
- [ ] Pruebas E2E con cuentas de prueba gratuitas, Premium y admin AAL2.
- [ ] Pruebas de aislamiento entre dos usuarios y ciclo completo de adjuntos en Storage.

**Regla de publicación:** no activar un procedimiento por el mero hecho de que tenga preguntas, pasos o documentos sembrados. Solo podrá pasar a `approved/enabled` cuando las citas estén literalmente cotejadas, todos los documentos activos estén aprobados, y el revisor autorizado complete la aprobación con MFA AAL2. La aprobación jurídica sustantiva debe ser realizada o confirmada por un profesional habilitado; el hash y la presencia de una frase en una página solo prueban integridad textual, no interpretación ni aplicabilidad jurídica.


## Pruebas SQL adicionales realizadas — 9 de diciembre de 2026

Pruebas de permisos ejecutadas en transacciones de solo lectura y revertidas:

- [x] Rol `authenticated` con UUID de usuario sintético sin entitlement Premium: no ve procedimientos publicados (0 filas). La consulta no crea ni modifica expedientes.
- [x] Rol `anon`: lectura directa de `public.ext_sessions` rechazada por PostgreSQL con `permission denied for table ext_sessions`.
- [x] Rol `authenticated` con UUID sintético: no ve estados documentales de otros usuarios (0 filas en tabla de estado vacía).
- [ ] No se ha podido probar aislamiento real entre dos cuentas con expedientes propios, porque no se han creado dos cuentas Supabase de prueba autenticadas ni se han insertado expedientes de prueba.
- [ ] No se ha ejecutado carga/descarga/borrado en Storage: requiere tokens de usuario de prueba y no debe hacerse con credenciales o expedientes reales.

### Autorización del propietario
El propietario ha confirmado que desea que se complete todo el trabajo, incluida la parte jurídica. Esta autorización permite continuar con las tareas técnicas y la preparación editorial, pero no sustituye la verificación de fuentes, el control MFA AAL2 ni una aprobación profesional de contenido jurídico.


## Corrección jurídica puntual incorporada en Supabase — 9/12/2026

Se corrigieron dos registros de cita que describían de forma demasiado amplia el alcance de la STS 868/2026 (BOE-A-2026-19632):

- La nulidad declarada en el fallo se limita al párrafo tercero del art. 101.1 en cuanto a la prohibición relativa a ETT en autorizaciones de temporada/cambio de empleador/cadena de contratos.
- El fallo desestima las restantes pretensiones anulatorias; no se debe describir como anulados los arts. 94.1.f), 97.4, 98.1, 159.1, 160.1 y 2, 166.1 ni 196.b).
- El auto de rectificación de 1/09/2026 incorpora interpretación del art. 159.1 sobre residencia efectiva habitual de menores y ausencias temporales justificadas.
- Se registraron extractos cortos del fallo/auto para orientar la revisión.

**Alcance:** esta corrección de contenido no supone aprobación jurídica ni validación de hash de fuente. Las dos citas siguen pendientes de revisión formal; no se han activado procedimientos.


## Segunda tanda de cotejo documental — 9 de diciembre de 2026

Se ha contrastado directamente con el texto consolidado del BOE (última actualización publicada 15/04/2026) el fundamento documental de cinco citas de los recorridos de arraigo y familiares, y se han corregido en Supabase sus referencias y extractos:

- Arraigo — antecedentes penales: RD 1155/2024, art. 130.2. La exigencia se limita a los supuestos enumerados en el precepto y a personas mayores de edad penal; el certificado se refiere a los países de residencia durante los cinco años anteriores a la entrada en España, con las excepciones previstas en el propio apartado.
- Familiares de españoles — identificación del familiar español: art. 96.a).1.º.
- Familiares de españoles — identificación del familiar extranjero: art. 96.b).1.º.
- Familiares de españoles — acreditación del vínculo: art. 96.b).2.º.
- Familiares de españoles — dependencia/cargo: art. 96.b).3.º y 4.º; se ha marcado expresamente como exigencia condicionada, no universal.

También se han actualizado los campos `legal_basis` de los cinco documentos correspondientes en el catálogo. Las citas y documentos continúan en `pending_review`; no se ha escrito ninguna aprobación ni se han activado procedimientos.

**Verificación posterior en base de datos:** 47 citas totales; 7 con algún extracto literal; 0 con hash y cita marcados como verificados; 0 aprobadas. Catálogo: 28 documentos; 0 aprobados. Los siete extractos existentes son material de cotejo pendiente, no equivalen a verificación de huella ni aprobación jurídica.

**Importante sobre el estado anterior:** la auditoría inicial indicaba que ninguna cita tenía extracto. Esa cifra describía el estado previo a las dos citas de la STS 868/2026 y a esta segunda tanda; la cifra vigente tras esta actualización es 7/47.

Fuentes oficiales de cotejo:
- Reglamento consolidado: https://www.boe.es/eli/es/rd/2024/11/19/1155/con
- RD 316/2026: https://www.boe.es/eli/es/rd/2026/04/14/316
- Instrucciones de Migraciones: https://www.inclusion.gob.es/es/web/migraciones/instrucciones

El texto consolidado del BOE advierte que tiene carácter informativo; para aprobación jurídica final deben cotejarse también las publicaciones oficiales modificativas y cualquier corrección o resolución posterior aplicable.


## Corrección de alcance de la STS 868/2026 tras cotejo del fallo íntegro — 9 de diciembre de 2026

**Corrección importante de una anotación anterior:** el resumen previo que afirmaba que la sentencia solo anuló el párrafo tercero del art. 101.1 era incompleto e incorrecto. Se ha vuelto a cotejar el fallo íntegro publicado en el BOE (BOE-A-2026-19632) y se han corregido los dos registros de cita correspondientes en Supabase.

El ordinal segundo declara la nulidad de:
- Art. 101.1, párrafo tercero, en cuanto a la prohibición relativa a empresas de trabajo temporal.
- Inciso del art. 94.1.f) sobre constitución de la relación conforme al ordenamiento jurídico español.
- Inciso del art. 196.b) que exigía que la dependencia económica del ascendiente se produjera en el país de origen/procedencia, en la medida descrita en el fallo.
- Incisos de los arts. 97.4 y 98.1 que imponían denegación automática por antecedentes penales sin ponderación individualizada en supuestos comprendidos en el art. 20 TFUE.
- Incisos «solteras» del art. 159.1 y «solteros» del art. 160.1.
- Inciso del art. 159.1 sobre no haberse ausentado del territorio nacional desde el nacimiento.
- Inciso del art. 160.2 sobre constitución de la relación conforme al ordenamiento jurídico español.
- Inciso «en su caso» del art. 166.1, con el alcance imperativo indicado por el fallo.
- Art. 197.2 íntegro.

El ordinal tercero desestima las restantes pretensiones anulatorias. El auto de rectificación de 1/09/2026 añade al fallo la interpretación de residencia efectiva habitual en España del menor para el art. 159.1, sin que ausencias temporales y justificadas determinen por sí mismas la inaplicación. El auto no reabre ni estima la impugnación del plazo de seis meses: la desestima expresamente.

**Fuente primaria cotejada:** https://www.boe.es/buscar/doc.php?id=BOE-A-2026-19632 (publicación íntegra del fallo y auto, BOE de 22/09/2026).

**Cambios en Supabase:** actualizados los registros de cita `bd3acc36-601d-4c8f-81c1-3ca088e46d9f` y `90da9c5f-acda-4664-89e8-85dd083e3d34` con el alcance completo de la nulidad, extractos y URL oficial. Permanecen `pending_review`; no se ha marcado hash ni aprobación.

Esta corrección debe propagarse a las reglas y textos de los recorridos afectados antes de publicar: familiares de españoles, menores, dependencia económica, antecedentes penales, temporada/ETT y presentación electrónica. La revisión de aplicación a cada procedimiento sigue pendiente.


## Actualización del orientador de arraigo y estudios — 9 de diciembre de 2026

Se ha cotejado el texto oficial del RD 316/2026 (BOE-A-2026-8284) y se han aplicado estas correcciones:

- En el recorrido de arraigo se pregunta ahora expresamente si la persona ya tiene una autorización de estancia/residencia o está interesada en un procedimiento para obtenerla, prorrogarla, renovarla o modificarla. Es una comprobación del requisito del art. 126.h), no una petición automática de justificante de protección internacional.
- Se incorpora al aviso del arraigo social el análisis específico del art. 127.c): vínculos familiares definidos por el precepto, medios económicos disponibles en España (mínimo del 100 % del IPREM en el supuesto descrito) o, si no se acreditan esos vínculos, informe favorable de integración. No se generaliza a todas las modalidades.
- En estudios se añade una advertencia acotada sobre el art. 190.6 para la modificación desde estancia por estudios: dos meses previos o tres posteriores en los supuestos regulados, con prórroga de la autorización anterior durante la tramitación. Se advierte que no es un plazo universal para cualquier trámite de estudios.

**Base de cotejo:** RD 316/2026, publicación oficial https://www.boe.es/eli/es/rd/2026/04/14/316; Reglamento RD 1155/2024, arts. 125 y 127, texto BOE https://www.boe.es/eli/es/rd/2024/11/19/1155/con.

**Cambios de datos:** se actualizaron en Supabase las citas de los arts. 125.1, 126.h) y 127.c), incorporando extractos literales y efectos jurídicos delimitados. Verificación posterior: las tres filas reflejan los nuevos artículos y tienen extractos; continúan `pending_review`, sin hash ni aprobación.

**Estado:** commit del orientador `fd0053352fc9f2c7c859ce7a782423f28e76bab1`. No se han activado procedimientos ni se ha sustituido la revisión jurídica profesional.


## Ampliación del filtro de arraigo: protección internacional y cómputo — 9 de diciembre de 2026

El cotejo del art. 126 del RD 1155/2024 ha permitido precisar dos filtros distintos que deben preguntarse antes de orientar hacia arraigo:

- Art. 126.a): no tener la condición de solicitante de protección internacional en el momento de presentar ni durante la tramitación, en los términos de la definición reglamentaria.
- Art. 126.b): regla general de permanencia continuada de dos años; el tiempo durante la tramitación de protección internacional no computa hasta resolución firme administrativa y, en su caso, judicial. El propio precepto exceptúa al arraigo familiar del requisito de permanencia mínima.
- Art. 126.h), añadido por RD 316/2026: filtro adicional por titularidad de otra autorización o participación en procedimientos de concesión, prórroga, renovación o modificación.

Se actualizó la cita de Supabase que estaba destinada a pruebas de permanencia para reflejar los apartados 126.a) y b), y se añadió una pregunta explícita sobre solicitud de protección internacional pendiente en el orientador. El texto de advertencia diferencia esta exclusión del nuevo apartado 126.h).

**Fuente BOE:** https://www.boe.es/buscar/act.php?id=BOE-A-2024-24099&p=20260922&tn=0 (art. 126) y https://www.boe.es/eli/es/rd/2026/04/14/316 (nuevo art. 126.h).

**Estado:** cita pendiente de revisión; sin hash ni aprobación. Commit del orientador: `709da35c1d273c49f94ad7b8839ffc1dd277d75a`. No se activan procedimientos.


La misma comprobación se ha propagado también a las preguntas estructuradas de `ext_requirements` en Supabase: `protection_status` ahora explica la exclusión y el cómputo del art. 126.a)-b), y `residence_authorization` pregunta además por procedimientos pendientes conforme al nuevo art. 126.h). Ambas siguen siendo preguntas obligatorias para la evaluación, no decisiones automáticas de concesión o denegación.


## Revisión documental por bloques: arraigo, estudios y familiares — 9 de diciembre de 2026

Se han revisado individualmente las 12 fichas de estos tres procedimientos en `ext_documents` y se han actualizado finalidad, aplicabilidad, obtención, base jurídica y advertencias cuando correspondía. Todas permanecen `pending_review`; no se ha atribuido aprobación ni identidad de revisor.

### Arraigo (4 fichas)
- Antecedentes penales: art. 130.2 RD 1155/2024, con las dos excepciones expresas de acreditación de antecedentes de tercer país y diferenciación del informe policial, que no genera denegación automática por sí solo.
- Protección internacional: documento condicionado a que exista solicitud; se usa para comprobar el art. 126.a)-b) y firmeza, no como requisito universal. Se anota que el plazo de la DA 20.ª del RD 316/2026 finalizó el 30/06/2026.
- Permanencia: art. 126.b), con excepción de arraigo familiar y regla de no cómputo de tramitación de protección internacional.
- Prueba de modalidad: art. 127.a)-e), especificando que contratos, matrícula, vínculos e informe de integración dependen del subtipo; no se muestran como documentos universales.

### Estudios (4 fichas)
- Admisión/matrícula: arts. 52 y 53.1, distinguiendo estudios superiores, secundaria, movilidad, voluntariado y actividades formativas.
- Medios y seguro: arts. 35.h)-i) y 54; se separan los requisitos de visado de las reglas de presentación desde España.
- Antecedentes: art. 35.j) para visado (mayoría de edad penal y estancia superior a seis meses), y arts. 53.2 y 54.4 para comprobaciones de oficio en España; no confundir certificado extranjero con informe policial.
- Certificado médico: art. 35.l), aplicable al procedimiento de visado; no debe presentarse como exigencia universal de toda solicitud dentro de España.

### Familiares (4 fichas)
- Documento del familiar español: art. 96.a).1.º, limitado a ese régimen y no trasladado al régimen UE o reagrupación general.
- Identidad y pasaportes: art. 96.a)-b), con diferenciación del familiar español y del familiar extranjero.
- Prueba del vínculo: art. 96.b).2.º y corrección por STS BOE-A-2026-19632: no exigir que la relación del art. 94.1.f) se haya constituido conforme al ordenamiento español.
- Dependencia: arts. 96.b).3.º-.4.º, 94.1 y 196, con anotación de que la STS anuló la limitación territorial del art. 196.2.b) en el alcance señalado por el fallo; valorar la dependencia sin imponer esa condición anulada.

### Corrección adicional de estudios
Al cotejar el texto vigente del art. 190, se corrigió una imprecisión del orientador: el art. 190.6 regula la ventana temporal de solicitud (dos meses antes o tres después en los supuestos previstos); el efecto del art. 190.7 no es una mera prórroga de la estancia anterior, sino que, una vez admitida a trámite, la autorización adquiere carácter provisional de residencia y trabajo hasta la resolución. La denegación extingue automáticamente esa situación provisional.

**Fuentes oficiales cotejadas:** RD 1155/2024 (arts. 35, 36, 52–55, 94–96, 126–127, 130.2 y 190): https://www.boe.es/eli/es/rd/2024/11/19/1155 ; RD 316/2026: https://www.boe.es/eli/es/rd/2026/04/14/316 ; STS BOE-A-2026-19632: https://www.boe.es/buscar/doc.php?id=BOE-A-2026-19632.

**Commits del orientador:** `a86f0ad396af29045ca005e3f60915f8630de8ff` (corrección art. 190.7), además de `709da35c1d273c49f94ad7b8839ffc1dd277d75a` (pregunta de protección internacional y filtros de arraigo).


## Segunda revisión del catálogo documental: nacionalidad, otros trámites, renovaciones y trabajo — 9 de diciembre de 2026

Se han revisado y actualizado las 16 fichas restantes del catálogo, con especial cuidado en no convertir documentos condicionales en requisitos generales:

### Nacionalidad por residencia (4 fichas)
- CCSE/DELE: Código Civil art. 22.4, RD 1004/2015 art. 6 y Orden JUS/1625/2016 art. 10; se reflejan exenciones y dispensas.
- Estado civil: Código Civil art. 22.2 y RD 1004/2015 art. 5.1.f), solo cuando se invoca una circunstancia que lo requiera.
- Historial de residencia: Código Civil art. 22.1-3; distingue plazos de diez, cinco, dos y un año, y residencia legal, continuada e inmediatamente anterior.
- Nacimiento/antecedentes: RD 1004/2015 art. 5.1.b)-c) y 5.3, con excepciones para refugiados/apátridas y regla especial para nacionales UE.

### Otros trámites (4 fichas)
- Se ha eliminado la idea de que existe una base jurídica única para NIE/TIE, tasas, representación o notificaciones.
- Identidad: se distingue NIE, TIE, pasaporte y documentos equivalentes.
- Tasas: se exige identificar el modelo y código del procedimiento concreto, así como posibles exenciones.
- Representación: Ley 39/2015 arts. 5 y 6; no se exige poder notarial universal.
- Notificaciones: Ley 39/2015 arts. 40-44, 68 y 121-124; conservar acto íntegro y fecha de notificación para calcular plazos.

### Renovación/modificación (4 fichas)
- Vida laboral/cotizaciones: RD 1155/2024 arts. 80-81, 86-87, 132 y 190, según autorización.
- Medios económicos: referencias separadas a arts. 62, 67-68, 127.c) y 190.5 cuando corresponden.
- TIE/resolución actual: se marca como instrumento de clasificación de la autorización de origen; no hay plazo único de renovación.
- Continuidad: se enumeran bases por tipo de autorización y se prohíbe usar una lista documental universal.

### Residencia y trabajo (4 fichas)
- Pasaporte: reglas diferenciadas de arts. 35.b), 38.d) y 130.1.a).
- Contrato/actividad: arts. 73-75 para cuenta ajena y 83-84 para cuenta propia.
- Empresa empleadora: arts. 74, 76 y 77; incluye obligaciones fiscales/Seguridad Social, medios empresariales y documentos concretos.
- Cualificación: arts. 74.1.f), 77.2.e) y 84.b), solo cuando la profesión/actividad lo requiera.

**Fuentes oficiales de cotejo:** Código Civil art. 22; RD 1004/2015 (arts. 5, 6 y 12); Orden JUS/1625/2016; Ley 39/2015; RD 1155/2024 (texto consolidado con actualización de 15/04/2026): https://www.boe.es/eli/es/rd/2024/11/19/1155/con.

**Estado global del catálogo:** las 28 fichas han recibido revisión editorial y referencias de aplicabilidad. Esto no equivale a aprobación jurídica: las 28 permanecen `pending_review`, sin revisor ni fecha de aprobación registrados. Los siete procedimientos siguen desactivados.


## Segunda pasada de referencias jurídicas de las 47 citas — 9 de diciembre de 2026

Se han corregido las referencias que todavía estaban marcadas como «pendiente de artículo» y se han alineado las citas documentales con los fundamentos de las fichas del catálogo. Entre otras, se concretaron:

- Estudios: arts. 35.j), 35.l), 35.h)-i), 52–54 y 53.1 del RD 1155/2024.
- Nacionalidad: Código Civil arts. 21–23; RD 1004/2015 arts. 5, 6 y 12; Orden JUS/1625/2016.
- Representación, notificaciones y subsanación: Ley 39/2015 arts. 5–6, 16, 40–44, 68 y 121–124.
- Renovaciones: artículos específicos de cada régimen (64, 71, 80–81, 86–87, 132 y 190).
- Trabajo inicial: arts. 73–77 para cuenta ajena y 83–85 para cuenta propia.
- Identificación: arts. 204–209, distinguiendo NIE, TIE y autorización sustantiva.
- Protección internacional: art. 126.a)-b), como comprobación condicional, no documento universal.

**Comprobación de estado tras los cambios en Supabase:** 47 citas totales; 11 con extracto literal; 0 referencias de artículo que sigan expresamente marcadas como pendientes; 0 citas con hash/quote verificados; 0 citas aprobadas. La ausencia de una referencia pendiente no equivale a aprobación: las 36 citas sin extracto siguen necesitando cotejo literal, y las 47 continúan en revisión pendiente.

El control de seguridad de GitHub para el último cambio de código (commit `a86f0ad396af29045ca005e3f60915f8630de8ff`) terminó con éxito. CodeQL seguía ejecutándose en la última consulta.
