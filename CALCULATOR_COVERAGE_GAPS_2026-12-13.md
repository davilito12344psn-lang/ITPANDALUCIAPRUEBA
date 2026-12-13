# Cobertura de pruebas de calculadoras Premium — 13-12-2026

## Inventario comprobado
El repositorio contiene 11 endpoints principales de cálculo/consulta Premium:

| Endpoint | Pruebas automatizadas específicas encontradas | Estado |
|---|---|---|
| `premium-itp-housing-calculate` | Aragón, Asturias, Baleares, Castilla-La Mancha y reglas territoriales generales; regresión territorial y navegador | Cobertura existente; ampliar por supuestos y devengo |
| `premium-itp-calculate` | `tests/regional-rules.test.ts` | Cobertura parcial |
| `premium-itp-vehicle-lookup` | Incluido en regresión de vehículos Premium | Cobertura de tipo y reglas; ampliar casos de datos oficiales |
| `premium-irpf-calculate` | Ninguna prueba específica localizada | Sin regresión de cálculo |
| `premium-isd-calculate` | Ninguna prueba específica localizada | Sin regresión de cálculo |
| `premium-modelo130-calculate` | Ninguna prueba específica localizada | Sin regresión de cálculo |
| `premium-modelo202-calculate` | Ninguna prueba específica localizada | Sin regresión de cálculo |
| `premium-modelo303-calculate` | Ninguna prueba específica localizada | Sin regresión de cálculo |
| `premium-modulos-calculate` | Ninguna prueba específica localizada | Sin regresión de cálculo |
| `premium-sociedades-calculate` | Ninguna prueba específica localizada | Sin regresión de cálculo |
| `premium-complementary-models-calculate` | Ninguna prueba específica localizada | Sin regresión de cálculo |

La regresión global actual tipa todas las funciones Premium, pero el tipado no demuestra que las cuotas fiscales sean correctas. Solo se encontraron seis archivos de prueba de cálculo en el repositorio y no cubren la mayoría de los modelos.

## Hallazgos concretos en la revisión de código
### Modelo 100 / IRPF
El backend actual se limita al ejercicio 2025 y devuelve `unsupported` para 2026, sin reutilizar automáticamente reglas antiguas. Es una protección correcta frente a un ejercicio no verificado.
Sin embargo, el alcance calculable es estrecho: rendimientos del trabajo dinerarios, declaración individual, edad de 18 a 64 años, sin descendientes, discapacidad, otras rentas ni retribuciones en especie. Además, solo seis comunidades tienen mínimo personal autonómico definido; el resto se rechaza aunque exista una escala autonómica en el código. Por tanto, no es todavía un Modelo 100 completo ni cubre todas las comunidades de régimen común.
**Acción:** no ampliar el alcance sin tabla normativa por ejercicio y comunidad, pruebas de tramos y contraste independiente con ejemplos AEAT.

### Sucesiones y Donaciones
El endpoint declara que calcula el régimen ordinario andaluz y excluye discapacidad, vivienda habitual, empresa familiar, explotaciones agrarias, usufructo/nuda propiedad, acumulación de donaciones, reglas especiales de seguros, no residentes y otros beneficios. Esto debe mostrarse claramente en la interfaz.
Parte de los requisitos de formalización y justificación de fondos se reciben como booleanos declarados por el usuario. La salida debe seguir identificándose como simulación condicionada a documentación, nunca como acreditación de los requisitos.
**Acción:** pruebas por grupos I–IV, herencia/donación, acumulación, ajuar, seguros, reducciones, bonificación, fecha de devengo y límites; validar tarifa y beneficios con normativa andaluza vigente.

### Modelo 130
El endpoint incluye reglas para 2026 y ramas especiales para 2027 (exoneración por retenciones, umbrales de cifra de negocios y modalidad alternativa). No se encontraron pruebas de cálculo. La rama 2027 necesita una matriz normativa con norma, artículo, publicación y entrada en vigor antes de activarse.
**Acción:** probar actividad directa/agraria, estimación normal/simplificada, porcentajes de retención, pagos anteriores, cuarto trimestre, inicio de actividad y cada excepción de 2027.

### Modelos 202, 303, módulos, Sociedades y complementarios
No se encontraron pruebas de cálculo específicas. El tipado de TypeScript no cubre reglas, casillas, bases, límites, redondeos, compatibilidad de regímenes ni cambios anuales.
**Acción:** extraer motores puros sin dependencias de red/usuario, crear fixtures por ejercicio y añadir pruebas de límites, redondeo, valores inválidos, combinaciones incompatibles y regresión normativa.

## Orden de saneamiento recomendado
1. Modelo 100 / IRPF: definir con precisión qué supuestos admite y evitar que la interfaz lo presente como completo.
2. ISD: revisar base imponible, ajuar, seguros, acumulación, reducciones y bonificación andaluza.
3. Modelo 130: revisar 2026 y bloquear cualquier opción 2027 no respaldada por norma publicada y vigente.
4. Modelo 303 y 202: contrastar casillas, tipos y plazos con AEAT del ejercicio correspondiente.
5. Módulos y Sociedades: revisar tablas anuales y regímenes especiales.
6. Modelos complementarios: validar uno por uno, no como una única familia.

**Criterio:** cada endpoint debe tener tests de cálculo independientes y ejemplos contrastados con fuentes oficiales. Un endpoint que no cubra un supuesto debe responder explícitamente como no soportado, no aproximarlo.
