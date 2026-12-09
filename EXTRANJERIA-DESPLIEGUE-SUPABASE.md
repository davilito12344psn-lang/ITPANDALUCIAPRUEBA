# Despliegue del simulador de Extranjería en Supabase

Proyecto configurado en `supabase/config.toml`: `mlfdqdroqtzptfjbgbjt`.

> Este documento describe el despliegue. Los archivos de código y migración están en GitHub; la ejecución de estos comandos en el proyecto Supabase todavía debe realizarse y verificarse.

## 1. Preparar el entorno

Desde una copia local actualizada del repositorio:

```bash
npm install
npx supabase --version
npx supabase login
npx supabase link --project-ref mlfdqdroqtzptfjbgbjt
```

Comprueba que el proyecto enlazado sea el correcto antes de continuar.

## 2. Revisar y aplicar migraciones

Las migraciones de Extranjería están en `supabase/migrations/` y usan los nombres:

- `20261209150000_extranjeria_simulator_core.sql`
- `20261209151000_extranjeria_citation_monitor_fields.sql`
- `20261209152000_secure_extranjeria_document_status.sql`
- `20261209153000_extranjeria_legal_references_draft.sql`
- `20261209154000_extranjeria_verified_source_hash.sql`
- `20261209160000_extranjeria_conditional_questions_and_steps.sql`
- `20261209161000_extranjeria_documents_catalog.sql`
- `20261209162000_extranjeria_authenticated_draft_preview.sql`
- `20261209163000_extranjeria_private_document_attachments.sql`
- `20261209164000_extranjeria_private_storage_bucket.sql`
- `20261209165000_extranjeria_legal_review_audit_fields.sql`

Antes de aplicar, revisa el SQL y el estado de migraciones del proyecto. Después:

```bash
npx supabase db push
```

Comprueba en el panel de Supabase que las tablas `ext_*`, las políticas RLS y el bucket privado `immigration-case-documents` se han creado.

## 3. Desplegar las Edge Functions

```bash
npx supabase functions deploy extranjeria-premium --project-ref mlfdqdroqtzptfjbgbjt
npx supabase functions deploy legal-review-admin --project-ref mlfdqdroqtzptfjbgbjt
```

Ambas funciones están configuradas con `verify_jwt = true`.

Las funciones usan el cliente Supabase con el JWT del usuario y políticas RLS. No configures la clave service-role en el navegador ni elimines las comprobaciones MFA.

Verifica que las funciones dispongan de `SUPABASE_URL` y de una clave pública de servidor (`SUPABASE_ANON_KEY` o `SUPABASE_PUBLISHABLE_KEY`). No añadas claves secretas al repositorio.

## 4. Comprobaciones de acceso

Prueba, al menos, estos perfiles:

1. Usuario anónimo: no debe acceder a los expedientes ni a los endpoints protegidos.
2. Usuario con cuenta básica: puede consultar la vista previa autenticada de borradores, pero no crear expedientes ni subir documentos.
3. Usuario Premium: puede crear y recuperar sus propios expedientes, actualizar estados y gestionar sus adjuntos.
4. Administrador sin MFA AAL2: no puede acceder al panel de revisión.
5. Administrador con MFA AAL2: puede revisar fuentes, citas, documentos y procedimientos.

Comprueba con dos usuarios Premium distintos que ninguno puede leer, abrir, cambiar o borrar el expediente ni los adjuntos del otro.

## 5. Revisión jurídica y activación

El panel `legal-review.html` permite:

1. Ejecutar una comprobación manual de las fuentes registradas.
2. Editar cada cita con artículo, extracto literal, efecto jurídico y URL oficial canónica.
3. Cotejar el extracto con el contenido oficial y la huella de la fuente monitorizada.
4. Aprobar cada cita y cada documento por separado.
5. Aprobar y activar el procedimiento cuando el backend confirme que no faltan preguntas, pasos, documentos ni citas.

Un cambio en una fuente monitorizada invalida las citas vinculadas y las devuelve a revisión. El monitor compara huellas; no interpreta jurídicamente los cambios. La monitorización es manual hasta configurar una tarea programada.

No actives un procedimiento sin revisión profesional de requisitos, excepciones, plazos, tasas, jurisprudencia y disposiciones transitorias.

## 6. Pruebas finales

- Crear un expediente por cada itinerario aprobado.
- Probar preguntas condicionales con respuestas que muestran y ocultan preguntas.
- Probar campos vacíos, valores no permitidos, fechas incorrectas y respuestas manipuladas.
- Subir PDF, TXT, CSV, DOCX y XLSX válidos y comprobar el límite de 10 MB.
- Rechazar archivos con extensión o firma incorrecta.
- Abrir y eliminar un adjunto con URL firmada temporal.
- Actualizar el estado documental sin perder el adjunto.
- Reabrir un expediente después de cerrar y volver a entrar.
- Imprimir el expediente y comprobar que el PDF contiene solo su información.
- Confirmar que no se presenta ninguna solicitud automáticamente.

## 7. Estado de finalización

El repositorio contiene el código y las migraciones. El despliegue en Supabase, las pruebas con credenciales reales y la aprobación jurídica siguen siendo pasos externos que deben completarse y verificarse antes de anunciar el simulador como operativo.
