Canal prioritario de comunicación

Objetivo: bandeja privada desplegable en Mi cuenta para consultas de clientes Premium y profesionales.

Roles:
- Cliente Premium: abre y responde sus propias consultas.
- Profesional: abre consultas propias para contactar con administración y responde las que tenga asignadas.
- CREADOR/ADMINISTRADOR: consulta la bandeja global, asigna profesionales y cambia estados; requiere MFA AAL2.
- Ningún usuario puede consultar conversaciones ajenas salvo administrador con MFA o profesional asignado.

Flujo:
1. El usuario abre una consulta y el servidor determina su rango real.
2. La conversación queda pendiente y sin asignación inicial.
3. CREADOR/ADMINISTRADOR asigna un profesional habilitado.
4. El profesional responde y actualiza el estado.
5. Cliente y profesional intercambian mensajes dentro de esa conversación.
6. Si el cliente vuelve a escribir tras una resolución/cierre, el hilo vuelve a pendiente.

Estados: pendiente, en_curso, esperando_usuario, resuelto, cerrado.

Seguridad:
- RLS activado en ambas tablas.
- Sin privilegios para anon.
- authenticated solo tiene SELECT/INSERT; no puede cambiar asignaciones ni estados directamente.
- Asignaciones y cambios de estado mediante RPC con comprobación server-side.
- MFA AAL2 para supervisión global y administración.
- Mensajes limitados a 5.000 caracteres y asuntos a 140.
- La bandeja se actualiza cada 30 segundos y los mensajes se cargan al desplegar cada conversación.

Límite operativo: la lista de profesionales disponibles se obtiene de perfiles.rango='profesional'. Si no existen cuentas con ese rango, la asignación queda vacía hasta habilitar una cuenta mediante el procedimiento autorizado. Esta implementación no asigna ni cambia rangos.
