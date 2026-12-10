# AUDITORÍA NORMATIVA Y FUNCIONAL — ITP VIVIENDA ANDALUCÍA 2026
**ID:** AUD-ITP-AND-2026-12-10-01  
**Fecha de revisión:** 10-12-2026  
**Código revisado:** rama `main`  
**Tipo:** revisión estática + contraste de normativa oficial BOE/BOJA/Junta de Andalucía.  
**Estado de pruebas de ejecución:** NOT RUN.  
**No se ha modificado código ni configuración.**

## 1. Alcance y fuentes

Se revisó la rama andaluza de `supabase/functions/premium-itp-housing-calculate/index.ts`, el consumidor `calculadora-itp-viviendas-server.js`, la normalización de municipios y la tabla local `ANDALUSIA_RURAL_2026`.

Fuentes oficiales contrastadas:
- Ley 5/2021, de 20 de octubre, de Tributos Cedidos de Andalucía, texto consolidado BOE, última actualización publicada el 31-12-2025.
- Artículos 41 y 43 de dicha Ley, en particular art. 43.1 letras a) a g), art. 43.2 y art. 43.3.
- Resolución de 15-12-2025 publicada en BOJA núm. 245 de 22-12-2025, con la relación de municipios con problemas de despoblación aplicable a devengos del 1-1-2026 al 31-12-2026.

## 2. Contraste de tipos y condiciones

| Supuesto | Regla legal 2026 | Resultado estático |
|---|---|---|
| Tipo general | 7 % (art. 41) | Coincide |
| Vivienda habitual hasta 150.000 € | 6 % (art. 43.1.a) | Coincide |
| Adquirente menor de 35 años, vivienda habitual hasta 150.000 € | 3,5 % (art. 43.1.b) | Coincide en condición codificada |
| Discapacidad del adquirente o integrante del núcleo familiar legal, vivienda habitual y valor hasta 250.000 € | 3,5 % (art. 43.1.c) | La rama contempla adquirente y familiar, con flags de acreditación |
| Familia numerosa, vivienda habitual de la familia, valor hasta 250.000 € | 3,5 % (art. 43.1.d) | Coincide en condición codificada |
| Víctima de violencia doméstica, vivienda habitual hasta 150.000 € | 3,5 % (art. 43.1.e) | Coincide en condición codificada |
| Víctima del terrorismo/persona afectada, vivienda habitual hasta 150.000 € | 3,5 % (art. 43.1.f) | Coincide en condición codificada |
| Inmueble en municipio con problemas de despoblación, vivienda habitual hasta 150.000 € | 3,5 % (art. 43.1.g) | Tipo y límite coinciden; lookup municipal contiene defecto confirmado en §3 |
| Valor límite y anejos | Valor del 100 % del pleno dominio de vivienda y anejos adquiridos conjuntamente (art. 43.2 y 43.3) | El motor exige `propertyValue` como valor fiscal total del 100 %, incluidos anejos |
| Varios compradores | Reducción proporcional a participación del adquirente que cumple | El motor usa `eligibleBuyerShare` |
| Matrimonio/pareja inscrita | Basta que cumpla al menos uno; no se aplica prorrateo del párrafo anterior | El motor usa el 100 % de la base cuando se declara matrimonio/pareja inscrita y existe participación elegible positiva |

**Límite importante:** esta tabla contrasta la regla legal con la lógica visible, no certifica que los documentos aportados por el contribuyente sean auténticos ni que todos los escenarios familiares queden probados por la UI.

## 3. Hallazgo confirmado

### H-AND-01 — La comparación del municipio rural falla por normalización de mayúsculas y acentos
**Prioridad:** P1 funcional / P2 fiscal-operativa.  
**Estado:** confirmado por inspección estática.

La función `normalizeMunicipality(value)` devuelve el nombre en minúsculas y sin diacríticos. Por ejemplo, `normalizeMunicipality("Abla")` devuelve `"abla"`.

Sin embargo, `ANDALUSIA_RURAL_2026` se construye con los nombres oficiales en su forma original, conservando mayúsculas y acentos (por ejemplo, `"Abla"`). La comprobación posterior ejecuta:

```ts
ANDALUSIA_RURAL_2026.has(normalizeMunicipality(municipality))
```

Un `Set` de JavaScript compara cadenas de forma exacta. Por tanto, `"abla"` no coincide con `"Abla"`; tampoco `"alcóntar"` coincide con `"Alcóntar"`. El guard rechaza incluso nombres válidos del anexo oficial.

**Impacto:** la condición rural andaluza del 3,5 % del art. 43.1.g queda inaccesible para nombres oficiales escritos con capitalización ordinaria; el supuesto no llega a la rama de cálculo. No es un riesgo de aplicar un beneficio indebido: es un falso rechazo que puede privar al usuario de una estimación reducida.

**Prueba determinista propuesta (NOT RUN):**
- Entrada `municipality="Abla"`, perfil `rural`, devengo 2026, vivienda habitual, valor ≤150.000 € y resto de condiciones válidas.
- Resultado actual esperado por el código: rechazo del guard municipal, pese a estar Abla en el anexo BOJA.
- Resultado correcto esperado: municipio reconocido y aplicación del tipo del 3,5 % si se cumplen todos los demás requisitos.

**Recomendación de corrección, no ejecutada:** construir el Set con la misma función de normalización (`new Set(names.map(normalizeMunicipality))`) o normalizar la entrada y las claves de manera idéntica. Añadir tests para mayúsculas, minúsculas, tildes y nombres compuestos. No modificar código hasta autorización.

### H-AND-02 — Nombres municipales con artículo pospuesto no se equiparan a su forma habitual
**Prioridad:** P2 funcional; asociado a H-AND-01.

La lista oficial contiene nombres como `"Bosque, El"`, `"Gastor, El"`, `"Tres Villas, Las"` y `"Granjuela, La"`. La normalización actual solo mueve artículos cuando el texto de entrada termina en artículo (por ejemplo, `"Bosque El"`); no convierte sistemáticamente las formas oficiales con coma en la forma habitual `"El Bosque"`, `"El Gastor"` o `"Las Tres Villas"`.

Incluso después de arreglar la diferencia de mayúsculas, algunas formas habituales pueden seguir sin coincidir.

**Recomendación:** usar un catálogo canónico de alias normalizados para cada municipio, con identificador INE como clave estable. Mantener el nombre oficial mostrado y aceptar alias de entrada. Probar ambos órdenes del artículo, tildes, guiones y apóstrofos.

## 4. Controles positivos verificados estáticamente

1. El motor exige `propertyValue` para Andalucía y lo define en el mensaje de validación como valor fiscal del 100 % del inmueble y anejos.
2. Rechaza que el valor total del inmueble sea inferior a la base imponible de la participación adquirida.
3. La rama del 3,5 % rural exige perfil `rural`, vivienda habitual, compromiso de residencia y límite de 150.000 €; además existe un guard previo para devengos de 2026 y pertenencia al listado.
4. La lista se declara para el ejercicio 2026 y el guard limita expresamente su uso a fechas de ese año.
5. La regla de varios adquirentes y la excepción de matrimonios/parejas inscritas están representadas en el cálculo mediante `eligibleBuyerShare` y `andaluciaMarriedOrRegistered`.

## 5. Riesgos pendientes de prueba o verificación

- Confirmar que `eligibleBuyerShare` se calcula correctamente desde las participaciones de todos los compradores y no se puede presentar incoherentemente con la identidad/condición personal declarada.
- Confirmar el alcance de la acreditación de discapacidad de persona del núcleo familiar y el vínculo/mínimo por ascendientes o descendientes.
- Confirmar que el formulario solicita y representa correctamente la inscripción oficial de la pareja de hecho; convivencia o pareja no inscrita no debe confundirse con pareja inscrita a efectos de la regla especial.
- Verificar adquisición conjunta de uno o dos garajes/anejos y que el límite de valor se evalúa sobre el 100 % de la vivienda y los anejos.
- Verificar todos los municipios del anexo BOJA frente a la tabla codificada, no solo el ejemplo determinista.
- Contrastar los estados de error y advertencia en la interfaz.

## 6. Matriz de regresión propuesta

Todos los casos están **NOT RUN**.

| ID | Caso | Resultado esperado |
|---|---|---|
| AND-01 | Municipio Abla | Reconocido tras normalización |
| AND-02 | Entrada ABLA / abla | Mismo resultado que Abla |
| AND-03 | Municipio con tilde, p. ej. Alcóntar | Reconocido sin depender de acentos |
| AND-04 | El Bosque / Bosque, El | Alias equivalentes |
| AND-05 | Las Tres Villas / Tres Villas, Las | Alias equivalentes |
| AND-06 | Municipio fuera del anexo 2026 | No aplicar el 3,5 % rural |
| AND-07 | Devengo 2025/2027 con perfil rural | Rechazo de listado fuera de vigencia |
| AND-08 | Vivienda habitual ≤150.000 € y municipio válido | 3,5 % si se cumplen los demás requisitos |
| AND-09 | Vivienda habitual >150.000 € con perfil rural | No aplicar 3,5 % rural; evaluar regla general aplicable |
| AND-10 | Compra conjunta con garaje/anejo | Límite calculado sobre valor conjunto |
| AND-11 | Dos compradores, uno elegible, no pareja inscrita | Tipo reducido solo sobre participación elegible |
| AND-12 | Matrimonio/pareja inscrita y uno elegible | Tipo reducido sobre toda la base conforme art. 43.2 |
| AND-13 | Pareja no inscrita marcada como inscrita | No debe concederse la regla especial |
| AND-14 | Discapacidad familiar sin vínculo/minimo familiar válido | No conceder automáticamente el beneficio |
| AND-15 | Prueba documental no marcada | No conceder tipo personal condicionado a acreditación |

## 7. Archivos y SHA revisados

| Archivo | SHA |
|---|---|
| `supabase/functions/premium-itp-housing-calculate/index.ts` | `7f5b6431a76089eaf25b51eb7308651d1cb89755` |
| `calculadora-itp-viviendas-server.js` | `0dcf7e029291c411ed1e466b3f1bb525f313380f` |

## 8. Límites y decisión

- No se ha modificado código, migraciones, base de datos, RLS, permisos, secretos ni funciones desplegadas.
- No se han ejecutado pruebas dinámicas.
- No se afirma que la fórmula completa de Andalucía esté fiscalmente certificada.
- H-AND-01 y H-AND-02 deben resolverse antes de considerar validada la aplicación del tipo rural andaluz.
- La corrección propuesta es local y acotada, pero queda bloqueada hasta autorización concreta.

---
**Fin del informe.**
