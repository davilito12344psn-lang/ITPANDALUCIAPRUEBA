# Registro consolidado de hallazgos — Tu empresa desde 0

**Fecha de consolidación:** 10/12/2026 · revisión fiscal y societaria adicional  
**Página auditada:** `empresa-desde-cero.html`  
**Rama de referencia:** `main`  
**Rama de correcciones:** `audit/empresa-desde-cero-fixes-v2`  
**Estado de producción:** sin cambios; sin despliegue.

Los hallazgos EMP-004 y EMP-005 de la primera numeración se consolidaron como ampliaciones técnicas de EMP-002 y EMP-001, respectivamente. No se cuentan como incidencias independientes.

| ID | Prioridad | Hallazgo resumido | Estado de auditoría |
|---|---|---|---|
| EMP-001 | Media | Simulador permite capital SL/SLU inferior a 1 €. | Corregido en rama aislada; pendiente de revisión en navegador y fusión. |
| EMP-002 | Media | Operaciones UE y terceros países agrupadas; no distingue bienes/servicios ni compras/ventas. | Corregido en rama aislada con siete rutas, incluida Canarias/Ceuta/Melilla; pendiente de revisión en navegador y fusión. |
| EMP-003 | Baja | Falta indicar que el alta RETA puede tramitarse hasta 60 días antes. | Corregido en rama aislada; pendiente de revisión en navegador y fusión. |
| EMP-006 | Baja | Importes negativos se convierten silenciosamente en cero. | Corregido en rama aislada; pendiente de revisión en navegador y fusión. |
| EMP-007 | Baja | Modelo 347 sin umbral general de 3.005,06 € por tercero. | Aclarado en rama aislada; pendiente de revisión en navegador y fusión. |
| EMP-008 | Baja | Modelo 130/131 sin explicación de las principales excepciones. | Aclarado en rama aislada; se detallan el tipo 19 %, la opción de cálculo especial y la exoneración de 85.000 € con sus dos requisitos acumulativos; pendiente de revisión y fusión. |
| EMP-009 | Baja | Modelo 390 sin ejemplos de exoneraciones habituales. | Aclarado en rama aislada; se incorporan límites de exclusión del método objetivo IRPF para 2026-2027 y se advierte que no equivalen a los del IVA simplificado; pendiente de revisión y fusión. |
| EMP-010 | Baja | IAE sin resumen de los principales supuestos de exención. | Ampliado en rama aislada con delimitación de exenciones, relación 036/840 y plazos generales; pendiente de revisión en navegador y fusión. |
| EMP-011 | Baja | Socios/administradores sin umbrales orientativos de control efectivo. | Aclarado en rama aislada con referencia al art. 305.2.b LGSS; requiere revisión de caso y fusión. |
| EMP-012 | Baja | No se informa de la vigencia de la certificación de denominación. | Aclarado en rama aislada: 3 meses para escritura y 6 meses de reserva; pendiente de revisión y fusión. |
| EMP-013 | Baja | CIRCE/DUE sin aclarar que no sustituye licencias ni todas las autorizaciones. | Aclarado en rama aislada; pendiente de revisión y fusión. |
| EMP-014 | Media | CTA «Solicitar valoración» lleva a formulario desactivado. | Texto corregido en rama aislada; pendiente de revisión y fusión. |
| EMP-015 | Baja | CTA «Continuar con Premium» conduce a página con pago aún no disponible. | Texto corregido en rama aislada; pendiente de revisión y fusión. |
| EMP-016 | Baja | No se diferencia expresamente denominación social, marca/nombre comercial y dominio. | Diferenciación y enlaces oficiales añadidos en rama aislada; pendiente de revisión y fusión. |
| EMP-017 | Baja | Configurador solo contempla autónomo, SLU y SL, aunque la guía menciona otras fórmulas. | Confirmado como limitación de alcance; ofrecer salida segura. |
| EMP-018 | Baja | Tarea de comunicación de apertura del centro aparece duplicada semánticamente si hay local y trabajadores. | Corregido en rama aislada; pendiente de revisión en navegador y fusión. |
| EMP-019 | Media | El simulador validaba importes de campos deshabilitados/no aplicables al cambiar de forma jurídica y dejaba editable el capital para autónomos. | Corregido en rama aislada: capital deshabilitado para autónomos y campos deshabilitados excluidos de la validación; pendiente de prueba en navegador. |
| EMP-020 | Baja | La guía no indicaba el plazo general de comunicación de apertura del centro de trabajo. | Corregido en rama aislada: plazo general previo o dentro de los 30 días siguientes y enlace al BOE; pendientes de revisar especialidades autonómicas y de construcción. |
| EMP-021 | Media | La síntesis fiscal omitía matices del inicio de actividad en la regla del 70 % del modelo 130 y detalles relevantes de exclusión en 347/390. | Corregido en rama aislada conforme a criterios AEAT: cálculo del 70 % durante el período de pago al iniciar actividad; exclusiones del 347 y compras del régimen simplificado; matices de exoneración y último 303 del 390. Pendiente de revisión jurídica final. |
| EMP-022 | Baja | La cabecera de la página cargaba una fotografía de un proveedor externo sin necesidad funcional. | Corregido en rama aislada: sustituida por un fondo CSS degradado para evitar la petición a Unsplash desde esta página. Las dependencias compartidas permanecen fuera de alcance. |
| EMP-023 | Baja | La hoja de ruta no indicaba que la primera inscripción empresarial y obtención del CCC debe solicitarse antes del inicio de actividad cuando se contrata por primera vez. | Corregido en rama aislada con referencia a Seguridad Social; pendiente de revisión de la casuística concreta. |
| EMP-024 | Baja | La guía no concretaba el plazo para comunicar al servicio público de empleo el contenido de los contratos. | Corregido en rama aislada: diez días hábiles siguientes a la concertación y referencia a la copia básica cuando proceda; pendiente de revisión jurídica final. |
| EMP-025 | Media | La ruta de comercio electrónico no explicitaba el derecho de desistimiento en ventas a distancia ni sus excepciones. | Corregido en rama aislada: información general de 14 días naturales y excepciones legales, con referencia a BOE y Centro Europeo del Consumidor; pendiente de revisión por tipo de producto/servicio. |
| EMP-026 | Media | La ruta online mencionaba cookies sin concretar el consentimiento exigible para las no técnicas ni la visibilidad de rechazo/retirada. | Corregido en rama aislada conforme a la guía AEPD: consentimiento previo e informado, aceptar/rechazar con igual visibilidad y retirada sencilla. Pendiente de comprobación del banner real del sitio, que está fuera del alcance de esta página. |
| EMP-027 | Alta · dependencia externa | La política de privacidad compartida mantiene identidad/NIF/domicilio/correo del responsable como pendientes y se declara borrador, pero `contacto.html`/`contacto-form.js` permiten enviar consultas autenticadas con asunto y mensaje a Supabase tras marcar una casilla de consentimiento. La política de cookies también figura pendiente. | No corregido: afecta a `privacidad.html`, `aviso-legal.html`, `contacto.html` y `contacto-form.js`, fuera del alcance autorizado. Bloquea nuevas activaciones y exige revisión global urgente de la recogida de datos ya operativa. El formulario de presupuesto sí permanece desactivado. Se escala como dependencia de producción. |
| EMP-028 | Baja · accesibilidad | La página carecía de un enlace para saltar al contenido principal y la navegación no estaba identificada con una etiqueta accesible; tampoco se exponía el enlace actual mediante `aria-current`. | Corregido en rama aislada: enlace de salto visible al recibir foco, destino principal enfocable, nombre de navegación, `aria-controls`/`aria-expanded` en el botón de menú y `aria-current="page"`. Se añade además una impresión centrada en la hoja de ruta. Pendiente de comprobación en navegador y lector de pantalla. |
| EMP-029 | Media · cumplimiento sectorial | La ruta de comercio electrónico no incluía la obligación de comprobar la aplicabilidad de los requisitos de accesibilidad de la Ley 11/2023 ni la exención prevista para microempresas prestadoras de servicios. | Corregido en rama aislada: se añade comprobación de ámbito y posible exención, sin afirmar que todas las tiendas online están sujetas ni que todas están exentas; se enlaza la Ley 11/2023 y la guía oficial para microempresas. |
| EMP-030 | Media · contraste visual | El texto de los rótulos `.company-kicker` se mostraba en dorado claro sobre tarjetas blancas, con contraste aproximado 1,81:1, insuficiente para texto normal. El foco del enlace de salto también usaba un dorado con contraste aproximado 2,48:1 sobre blanco. | Corregido en rama aislada: rótulos oscuros 5,73:1 sobre blanco y dorado claro reservado al fondo oscuro del hero (8,08:1); foco del enlace de salto cambiado a azul oscuro (11,27:1). Cálculo basado en colores CSS; contraste renderizado final pendiente de navegador. |
| EMP-031 | Media · foco visible | Los estilos globales de foco utilizan un dorado con contraste inferior a 3:1 sobre blanco en varios controles y enlaces. | Corregido solo en los componentes de esta página: foco azul oscuro para wizard, simulador y fuentes, foco blanco en el hero oscuro. No se altera `styles.css`; pendiente de prueba visual con teclado en navegador. |
| EMP-032 | Baja · precisión fiscal y societaria | El resumen del IAE no delimitaba con suficiente precisión las exenciones, la relación entre los modelos 036/840 ni los plazos; el 347 no indicaba el plazo de febrero; y la regla de SL con capital inferior a 3.000 € no explicaba el porcentaje de reserva legal ni la responsabilidad solidaria especial. | Corregido en rama aislada: se detallan exenciones y supuestos de 840, plazo general de alta, presentación del 347 en febrero e inclusión de IVA/recargos en el umbral; se explica la reserva legal mínima del 20 % del beneficio y la responsabilidad solidaria en liquidación conforme al art. 4 LSC. Referencias AEAT/BOE añadidas. Pendiente de revisión humana y navegador. |
| EMP-033 | Alta · actualización normativa ambiental andaluza | La hoja de ruta solo mencionaba genéricamente declaración responsable, licencia de actividad/apertura o autorización ambiental; no reflejaba el cambio normativo andaluz vigente desde el 20/06/2026. | Corregido en rama: se incorpora la Ley 2/2026 y la nueva licencia ambiental municipal para las actuaciones de su anexo I, con advertencia de obtención previa; se distingue de la declaración responsable de efectos ambientales, AAU y AAI, según el caso. Se añaden enlaces oficiales BOE/Junta. Pendiente de comprobación por actividad y municipio y revisión humana. |
| EMP-034 | Media · precisión de requisitos sanitarios alimentarios | La tarea de hostelería mencionaba registros y formación alimentaria sin distinguir RGSEAA de registros autonómicos para comercio minorista, ni aclarar que no existe un carnet oficial único de manipulador. | Corregido en rama: se explica que bares/restaurantes y otros minoristas siguen normalmente el registro autonómico, mientras otras actividades pueden quedar en RGSEAA; se concreta la obligación empresarial de garantizar formación adecuada y acreditable y se descarta la idea de carnet oficial único u homologación estatal general de cursos. Referencias AESAN añadidas. Pendiente de confirmación por actividad y autoridad sanitaria autonómica. |

| EMP-035 | Media · cobertura sectorial agraria y ganadera | El configurador remitía de forma genérica a registros agrarios/ganaderos y requisitos fitosanitarios, sin identificar REAFA, REGA, ROPO, el requisito previo para iniciar explotación ganadera ni la actualización del cuaderno de explotación aplicable en 2026. | Corregido en rama: se distinguen REAFA (con exclusión de consumo doméstico privado y plazo general de un mes), REGA (inscripción/código previo al inicio), ROPO (solo sectores/actividades sujetos) y anotaciones de fertilización/cuaderno con remisión a excepciones. Se añaden fuentes oficiales de Junta de Andalucía. Pendiente de determinar requisitos concretos por especie, cultivo, superficie, comercialización y municipio. |
| EMP-036 | Media · validez estructural HTML | El bloque de fuentes contenía una apertura de lista mal formada (<code>&lt;ul&lt;li&gt;</code>) y un carácter &gt; suelto entre elementos, lo que podía producir un DOM distinto del pretendido y afectar a la semántica/navegación. | Corregido en rama: se normaliza la apertura como <code>&lt;ul&gt;&lt;li&gt;</code> y se elimina el carácter sobrante. Pendiente de validación del DOM en navegador real. |

| EMP-037 | Alta · obligaciones de consumo en Andalucía | La ruta de comercio trataba las hojas de reclamaciones como obligación condicionada y no reflejaba el sistema electrónico Hoj@ regulado y actualizado por la Orden de 24/04/2026. Tampoco detallaba los plazos de garantía legal para bienes y contenidos/servicios digitales. | Corregido en rama: se exige comprobar hojas en papel y alta en Hoj@ Empresas, cartel oficial/QR según modalidad, entrega inmediata y gratuita y respuesta en diez días hábiles. Se resumen los plazos generales de garantía: bienes nuevos 3 años, usados con pacto individual mínimo 1 año, suministro digital puntual 2 años y continuo durante el período contratado. Se añaden referencias Junta/Consumo Responde y BOE. Pendiente de verificar cartel y procedimiento concreto para cada canal/establecimiento. |

| EMP-038 | Media · información legal y contratación electrónica | La ruta de negocio online pedía identificar al titular y publicar condiciones legales, pero no concretaba los datos de acceso permanente exigidos por la LSSI ni la información previa al procedimiento de contratación electrónica. | Corregido en rama: se enumeran identidad/denominación, domicilio, correo y contacto directo, datos registrales/fiscales que procedan y, antes de contratar, pasos, archivo y acceso al contrato, corrección de errores, idiomas y condiciones generales reproducibles. Se añade la Ley 34/2002 (arts. 10 y 27). Pendiente de revisión de la web real y de la operativa concreta de contratación. |

| EMP-039 | Media · información de precios y facturación en comercio | La ruta comercial resumía precio final y justificantes, pero no identificaba las obligaciones sobre exposición de precios, precio por unidad de medida, prohibición de cobrar por encima del precio anunciado ni los supuestos de factura simplificada/completa. | Corregido en rama: se añade una tarea específica que diferencia precio final visible, precio por unidad de medida cuando proceda y sus excepciones, tarifas de servicios, precio anunciado y requisitos de facturación. Se incorporan fuentes BOE: Decreto Legislativo 1/2012, texto refundido de la Ley del Comercio Interior de Andalucía, RD 3423/2000 y RD 1619/2012. Pendiente de revisión humana por tipo de producto, canal y operación. |

## Comprobaciones satisfactorias

- 38 IDs HTML; sin duplicados.
- 78 etiquetas de lista de apertura y 78 de cierre; sin desbalance.
- Se incorporan aclaraciones fiscales, societarias y ambientales en EMP-007 a EMP-013, EMP-016, EMP-032, EMP-033, EMP-034, EMP-035 y EMP-036; EMP-017 queda advertido como límite funcional.
- 13 referencias locales comprobadas; sin rutas ausentes en el inventario inicial.
- Enlaces externos con nueva pestaña incluyen `rel="noopener"`.
- Los dos hashes CSP de scripts inline se verificaron contra el contenido exacto: el primero se conserva y el segundo se actualizó para reflejar el script de la rama.
- 432 combinaciones de la función de generación del configurador ejecutadas sin excepciones.
- Selector internacional: se incorpora actualización reactiva del bloque al cambiar la categoría o desactivar las operaciones internacionales; verificación estática añadida, pendiente de navegador real.
- Valores iniciales del simulador recalculados y coincidentes: autónomo 525,00 €; SL/SLU 943,19 €; mensual 90,00 €.
- No se detectaron inserciones directas de entradas libres en el HTML generado; los textos proceden de constantes internas y opciones cerradas.
- La hoja global contiene reglas de foco visible, responsive y movimiento reducido.

## Limitaciones pendientes

- No se ha ejecutado un navegador real ni pruebas end-to-end.
- No se han probado consola, red, autenticación, Supabase, impresión, lector de pantalla, zoom o dispositivos móviles reales.
- No se ha verificado por captura de red el comportamiento de privacidad; solo se ha inspeccionado el código.
- Las obligaciones locales y sectoriales deben determinarse por municipio y actividad concreta.
- No se han aplicado correcciones a producción.

## Orden de corrección recomendado

1. **Primero EMP-001 y EMP-006:** validación de capital y de entradas numéricas; son los defectos más concretos del simulador.
2. **Después EMP-002 y EMP-018:** mejorar la lógica del configurador y evitar duplicidades.
3. **Después EMP-014 y EMP-015:** corregir las expectativas de las llamadas a la acción.
4. **Después EMP-003 y EMP-007 a EMP-013, EMP-016 y EMP-017:** mejoras editoriales y de cobertura jurídica.
5. Ejecutar regresiones, revisión CSP y pruebas reales antes de integrar cualquier cambio.

**Recuento actualizado:** 38 hallazgos únicos (EMP-001 a EMP-003 y EMP-006 a EMP-040; EMP-004/005 consolidados).

**Fuentes nuevas EMP-032:** AEAT, exenciones IAE y modelos 840/036: https://sede.agenciatributaria.gob.es/Sede/declaraciones-informativas-otros-impuestos-tasas/impuesto-sobre-actividades-economicas/tengo-que-presentar-declaracion-iae.html · AEAT, plazo 347: https://sede.agenciatributaria.gob.es/Sede/todas-gestiones/impuestos-tasas/declaraciones-informativas/modelo-347-decla_____racion-anual-operaciones-personas_/plazo-presentacion-modelo-347.html · BOE, Ley de Sociedades de Capital art. 4: https://www.boe.es/eli/es/rdlg/2010/07/02/1/con.

**Fuentes nuevas EMP-033:** BOE, Ley 2/2026: https://www.boe.es/eli/es/an/l/2026/03/12/2/con · Junta de Andalucía, licencia ambiental: https://www.juntadeandalucia.es/medioambiente/portal/areas-tematicas/prevencion-y-calidad-ambiental/prevencion-ambiental/licencia-ambiental.

**Fuentes nuevas EMP-034:** AESAN, formación de manipuladores: https://aesan.gob.es/seguridad-alimentaria/higiene-alimentos/manipuladores-alimentos · AESAN, preguntas frecuentes sobre registros sanitarios: https://www.aesan.gob.es/es/operadores-economicos/preguntas-y-respuestas-frecuentes · RGSEAA: https://www.aesan.gob.es/registro-sanitario/empresas-alimentarias.

**Regla de cierre:** ningún hallazgo se marca como corregido hasta que exista un cambio identificable, prueba reproducible y revisión de regresión. Ningún cambio se desplegará como parte de esta auditoría sin una autorización separada.

**Fuentes nuevas EMP-035:** Junta de Andalucía, REAFA: https://www.juntadeandalucia.es/servicios/sede/tramites/procedimientos/detalle/11737.html · REGA: https://www.juntadeandalucia.es/servicios/sede/tramites/procedimientos/detalle/183.htm · ROPO: https://www.juntadeandalucia.es/organismos/agriculturapescaaguaydesarrollorural/areas/agricultura/sanidad-vegetal/paginas/ROPO-sectores.html · Cuaderno de explotación: https://www.juntadeandalucia.es/organismos/agriculturapescaaguaydesarrollorural/areas/agricultura/cuaderno-explotacion.html · BOE, Código de las Profesiones Reguladas: https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=536&modo=1&tipo=L.

**Fuentes nuevas EMP-037:** Junta de Andalucía, Orden de 24 de abril de 2026 sobre Hoj@: https://www.juntadeandalucia.es/boja/2026/82/1 · Consumo Responde, obligaciones empresariales en Andalucía: https://www.consumoresponde.es/art%C3%ADculos/obligaciones_de_las_empresas_en_materia_de_quejas_y_reclamaciones_en_andalucia · BOE, RDL 1/2007 consolidado: https://www.boe.es/buscar/act.php?id=BOE-A-2007-20555.

**Fuentes nuevas EMP-038:** BOE, Ley 34/2002 (LSSI), arts. 10 y 27: https://www.boe.es/buscar/act.php?id=BOE-A-2002-13758.




| EMP-040 | Media · promociones y rebajas | La ruta de comercio no explicaba cómo mostrar el precio anterior en una reducción de precio ni la regla de los 30 días, actualizada en Andalucía con efectos desde el 23/03/2026. | Corregido en rama: se añade una tarea condicional para promociones y rebajas: mostrar junto al precio reducido el precio anterior (menor precio aplicado en los 30 días anteriores), con las excepciones legales de productos puestos a la venta por primera vez y determinados perecederos; informar de condiciones, productos y vigencia, y ajustar publicidad a existencias. Se cita el texto refundido andaluz, art. 60 bis y art. 61. Pendiente de revisión humana por tipo de promoción/producto. |

**Fuentes nuevas EMP-039:** BOE, Ley 7/1994 de Actividad Comercial de Andalucía (precios, exposición al público y servicios): https://www.boe.es/buscar/act.php?id=BOJA-b-2012-90003 · BOE, Real Decreto 3423/2000 (indicación de precios y unidad de medida): https://www.boe.es/buscar/act.php?id=BOE-A-2000-24118 · BOE, Real Decreto 1619/2012 (obligaciones de facturación): https://www.boe.es/buscar/act.php?id=BOE-A-2012-14696.

**Fuente nueva EMP-040:** BOE, texto refundido de la Ley del Comercio Interior de Andalucía, Decreto Legislativo 1/2012, arts. 60 bis y 61 (redacción consolidada con efectos de 23/03/2026): https://www.boe.es/buscar/act.php?id=BOJA-b-2012-90003.
