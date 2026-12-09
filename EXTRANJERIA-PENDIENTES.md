# Simulador de Extranjería — tareas pendientes

## Hecho en esta primera entrega

- [x] Sustituir el orientador de dos preguntas por un asistente guiado de tres pasos.
- [x] Crear `extranjeria-orientador.js` separado de la página, siguiendo el patrón de los simuladores existentes.
- [x] Añadir siete rutas iniciales: trabajo, familia, estudios, renovación/modificación, arraigo/circunstancias excepcionales, nacionalidad y otros trámites.
- [x] Generar una hoja de ruta, lista documental con casillas, advertencias y enlaces oficiales.
- [x] Añadir opción de imprimir o guardar el resultado como PDF.
- [x] Mantener el aviso de que la orientación no determina elegibilidad ni sustituye una revisión profesional.
- [x] Conectar el nuevo JavaScript desde `extranjeria.html`.

## Pendiente para considerar el simulador terminado

### Prioridad crítica — backend y datos

- [ ] Crear y desplegar la Edge Function `extranjeria-premium`: la interfaz actual la invoca, pero no existe en `supabase/functions/` del repositorio.
- [ ] Crear y aplicar migraciones para procedimientos, preguntas, reglas condicionales, pasos, documentos, citas jurídicas, sesiones y estados documentales.
- [ ] Implementar RLS y políticas para que cada usuario solo pueda leer y modificar sus expedientes y documentos.
- [ ] Validar en servidor la suscripción Premium, permisos de administración y autenticación MFA para revisión jurídica.
- [ ] Crear y desplegar la Edge Function `legal-review-admin`: el panel `legal-review.js` la invoca, pero no existe en el repositorio.
- [ ] Añadir las funciones desplegadas a `supabase/config.toml` con verificación JWT adecuada.

### Prioridad alta — contenido jurídico

- [ ] Desarrollar cada procedimiento como flujo independiente con preguntas condicionales y ramificaciones; no limitarse a una lista genérica.
- [ ] Revisar y documentar requisitos, excepciones, legitimación, lugar de presentación, plazos, tasas y efectos de cada modalidad.
- [ ] Añadir citas concretas a artículos y disposiciones, con URL oficial y fecha de revisión.
- [ ] Revisar separadamente régimen general, familiares de españoles, régimen comunitario, protección internacional y otros regímenes especiales cuando se incorporen.
- [ ] Revisar nacionalidad por residencia con sus plazos específicos, continuidad, pruebas, dispensas y documentación.
- [ ] Someter preguntas, documentos y reglas a aprobación jurídica antes de activar cada procedimiento.

### Prioridad alta — expediente Premium

- [ ] Guardar respuestas y generar una referencia de expediente privada.
- [ ] Persistir el resultado, indicadores, advertencias y hoja de ruta.
- [ ] Crear checklist documental individual con estado, fecha de caducidad, notas e historial.
- [ ] Permitir carga privada de documentos con límites de tipo/tamaño, análisis seguro y acceso exclusivo del titular y personal autorizado.
- [ ] Incorporar exportación PDF del expediente y de la lista documental.
- [ ] Añadir seguimiento de requerimientos, subsanaciones, resoluciones y vencimientos, sin presentar automáticamente solicitudes.

### Prioridad media — experiencia y calidad

- [ ] Adaptar todas las preguntas al lugar donde se encuentra la persona y a su nacionalidad/régimen aplicable.
- [ ] Añadir validación de fechas y alertas de plazos sin prometer cómputos automáticos hasta validar cada regla.
- [ ] Añadir accesibilidad completa, navegación por teclado, mensajes de error y pruebas móviles.
- [ ] Probar los siete recorridos con respuestas completas, incompletas y contradictorias.
- [ ] Añadir pruebas de seguridad, permisos, RLS y aislamiento de expedientes.
- [ ] Verificar enlaces, formularios, tasas y fuentes oficiales antes de cada publicación.
- [ ] Añadir registro de versión jurídica y fecha de última revisión visible en cada procedimiento.

## Bloqueo detectado

La página ya carga el nuevo orientador básico, pero el simulador Premium no puede considerarse operativo hasta crear y desplegar las funciones `extranjeria-premium` y `legal-review-admin`, junto con sus tablas y políticas. La existencia de los archivos de interfaz no acredita que el backend esté desplegado.

## Criterio de publicación

No activar un procedimiento como asesoramiento Premium hasta que sus preguntas, reglas, documentos, citas y excepciones estén revisados y aprobados. Mantener siempre visible que el resultado es orientativo y que la decisión corresponde a la Administración.
