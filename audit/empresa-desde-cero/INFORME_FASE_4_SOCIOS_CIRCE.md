# Informe de cuarta fase — socios, administradores y constitución

**Fecha:** 10/12/2026  
**Archivo examinado:** `empresa-desde-cero.html`  
**Tipo:** contraste estático jurídico-administrativo. Sin cambios en producción.

## 1. Socios y administradores: revisión

La página dice que el encuadramiento del socio o administrador depende del control efectivo, funciones y remuneración, y que no se decide solo por el cargo. La formulación es correcta y evita una simplificación peligrosa.

Se recomienda, no obstante, aportar los criterios legales de presunción de control efectivo, con una advertencia de que deben analizarse también la convivencia, parentesco, funciones y prueba en contrario.

### EMP-011 — El texto de encuadramiento de socios/administradores no ofrece los umbrales legales orientativos
- **Prioridad:** Baja.
- **Ubicación:** bloque «Seguridad Social y contratación» y tarea de constitución del configurador.
- **Evidencia:** se indica correctamente que depende del control efectivo, funciones y remuneración, pero no se identifican las presunciones de control del artículo 305.2.b LGSS.
- **Regla contrastada:** control efectivo en todo caso con participación de al menos el 50 %; presunción salvo prueba en contrario cuando al menos la mitad del capital esté distribuido entre familiares convivientes hasta segundo grado, o participación igual/superior a un tercio, o igual/superior a un cuarto si se ejercen funciones de dirección y gerencia. El artículo 136 LGSS contempla la inclusión en Régimen General de socios trabajadores cuando no ejercen funciones de dirección/gerencia ni tienen control efectivo.
- **Impacto:** la frase actual es correcta pero no ayuda a detectar casos habituales de RETA frente a Régimen General.
- **Mejora propuesta:** incorporar una nota breve con los umbrales y advertir que no sustituyen el análisis completo de la situación.
- **Estado:** Confirmado como mejora informativa.

## 2. Denominación social y CIRCE

La página acierta al situar la certificación negativa del Registro Mercantil Central antes de la escritura y al recomendar estudiar CIRCE/PAE/DUE. La revisión ha detectado dos datos operativos útiles que no aparecen:

### EMP-012 — No se advierte de la vigencia de la certificación negativa de denominación
- **Prioridad:** Baja.
- **Ubicación:** hoja de ruta, paso «Comprueba nombre y actividad» y configurador de constitución.
- **Evidencia:** se indica que debe solicitarse la certificación, pero no se explica su vigencia.
- **Regla contrastada:** el Registro Mercantil Central indica vigencia de tres meses para otorgar escritura y reserva de la denominación durante seis meses desde la expedición.
- **Impacto:** el usuario puede dejar caducar la certificación mientras prepara la constitución.
- **Mejora propuesta:** añadir ambos plazos y enlace directo al RMC.
- **Estado:** Confirmado como mejora informativa.

### EMP-013 — CIRCE se recomienda sin indicar que el itinerario depende de los trámites admitidos y del caso concreto
- **Prioridad:** Baja.
- **Ubicación:** paso de constitución y configurador.
- **Evidencia:** se dice «puedes estudiar la vía CIRCE/PAE y el DUE», sin explicar que el sistema unifica trámites administrativos incluidos en el circuito, pero no sustituye licencias, autorizaciones sectoriales o todos los trámites particulares.
- **Impacto:** puede crearse la expectativa de que el DUE resuelve cualquier obligación de puesta en marcha.
- **Mejora propuesta:** aclarar que CIRCE/DUE agiliza y coordina los trámites integrados en el sistema, pero no elimina licencias locales ni autorizaciones sectoriales ni sustituye las comprobaciones del caso concreto.
- **Estado:** Confirmado como mejora informativa.

## 3. Fuentes oficiales contrastadas

- BOE, Ley General de la Seguridad Social, artículo 305.2.b (control efectivo y presunciones): https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724
- Seguridad Social, afiliación de socios y administradores: https://www.seg-social.es/wps/portal/wss/internet/Trabajadores/Afiliacion/10548/32825/625
- BOE, Ley General de la Seguridad Social, artículo 136 (Régimen General): https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724
- Registro Mercantil Central, certificación negativa, vigencia y reserva: https://www.rmc.es/informacion/denominacionsocial.aspx
- PAE electrónico, CIRCE y trámites integrados en DUE: https://www.paeelectronico.es/es-es/CreaEmpresaPorTiMismo/Paginas/CIRCE.aspx

## 4. Conclusión

No se ha encontrado una incorrección sustancial en la redacción actual de estos apartados. Se han documentado mejoras para que el itinerario sea más práctico y evite falsas expectativas. Las mejoras deben integrarse sin convertir los umbrales de Seguridad Social en una regla automática: el encuadramiento depende de todos los hechos y de la normativa aplicable.

No se ha modificado la página ni archivos compartidos. No se ha desplegado ningún cambio.
