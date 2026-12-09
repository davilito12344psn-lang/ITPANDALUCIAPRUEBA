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

Guía de despliegue: [EXTRANJERIA-DESPLIEGUE-SUPABASE.md](EXTRANJERIA-DESPLIEGUE-SUPABASE.md).\n\n## Pendiente antes de considerar el simulador terminado

### Bloqueo técnico: despliegue en Supabase
- [ ] Aplicar las migraciones al proyecto Supabase.
- [ ] Desplegar `extranjeria-premium` y `legal-review-admin`.
- [ ] Confirmar que las variables de entorno de Supabase están disponibles para ambas funciones.
- [ ] Verificar el bucket privado y sus políticas en el proyecto real.
- [ ] Probar con cuenta Premium, cuenta básica y administrador con MFA AAL2.
- [ ] Ejecutar pruebas de aislamiento RLS: un usuario no debe poder leer, descargar, actualizar ni borrar expedientes o archivos de otro usuario.
- [ ] Confirmar que GitHub Pages está sirviendo la última versión de la página y los scripts.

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
