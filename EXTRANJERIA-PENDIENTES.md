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
