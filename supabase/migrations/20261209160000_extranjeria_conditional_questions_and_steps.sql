begin;

with p as (select id,slug from public.ext_procedures)
insert into public.ext_requirements(procedure_id,requirement_key,question,explanation,answer_type,options,required_for_assessment,active,sort_order,visibility_condition)
select p.id,v.key,v.question,v.explanation,v.kind,v.options::jsonb,true,true,v.ord,v.condition::jsonb
from p join (values
 ('residencia-trabajo','work_location','¿Dónde se presentaría la solicitud?','El canal depende de si se inicia desde España o desde el extranjero.','select','["En España","Fuera de España","No lo sé"]',3,'{}'),
 ('residencia-trabajo','employer_offer','¿Existe una oferta o contrato de trabajo?','No introduzcas datos identificativos de la empresa ni del contrato.','select','["Sí","No","En preparación"]',4,'{"key":"work_kind","equals":"Cuenta ajena"}'),
 ('residencia-trabajo','contract_hours','¿La jornada y duración del contrato están definidas?','','select','["Sí","No","No lo sé"]',5,'{"key":"work_kind","equals":"Cuenta ajena"}'),
 ('residencia-trabajo','business_plan','¿Tienes un plan de actividad y medios para trabajar por cuenta propia?','','select','["Sí","No","En preparación"]',6,'{"key":"work_kind","equals":"Cuenta propia"}'),
 ('residencia-trabajo','current_permit_type','¿Qué tipo de autorización tienes actualmente?','','select','["Estancia por estudios","Residencia no lucrativa","Residencia y trabajo","Circunstancias excepcionales","Otra","No lo sé"]',7,'{"key":"work_kind","in":["Modificar autorización actual","Renovar autorización"]}'),
 ('familiares','applicant_location','¿Dónde se encuentra actualmente la persona solicitante?','','select','["En España","Fuera de España"]',3,'{}'),
 ('familiares','reference_status','¿La persona familiar extranjera tiene residencia legal en España?','','select','["Sí","No","No lo sé"]',4,'{"key":"reference_nationality","equals":"Extranjera residente en España"}'),
 ('familiares','dependent','¿Existe dependencia económica o necesidad de cuidados?','Solo puede ser relevante para determinados vínculos y modalidades.','select','["Sí","No","No lo sé"]',5,'{"key":"relative","in":["Padre/madre o ascendiente","Otro familiar"]}'),
 ('familiares','relationship_registered','¿El vínculo está inscrito o acreditado documentalmente?','','select','["Sí","No","No lo sé"]',6,'{"key":"relative","in":["Cónyuge o pareja","Hijo/a o descendiente"]}'),
 ('estudios','study_location','¿Desde dónde se solicitaría?','','select','["En España","Desde el extranjero"]',3,'{}'),
 ('estudios','duration','¿Cuánto dura el programa?','','select','["Hasta 90 días","Más de 90 días","No lo sé"]',4,'{}'),
 ('estudios','full_time','¿El programa es a tiempo completo?','','select','["Sí","No","No lo sé"]',5,'{"key":"study_type","in":["Estudios superiores","Educación secundaria"]}'),
 ('estudios','insurance','¿Tienes seguro médico con cobertura adecuada para la estancia?','','select','["Sí","No","Pendiente","No lo sé"]',6,'{}'),
 ('estudios','funds','¿Puedes acreditar medios económicos para el periodo de estancia?','','select','["Sí","No","Pendiente","No lo sé"]',7,'{}'),
 ('renovacion-modificacion','expiry_date','¿Cuál es la fecha de caducidad que aparece en tu autorización?','Introduce solo la fecha, sin adjuntar documentos ni números identificativos.','date','[]',3,'{}'),
 ('renovacion-modificacion','current_activity','¿Has mantenido la actividad o condición que fundamentó la autorización?','','select','["Sí","No","Ha cambiado","No lo sé"]',4,'{"key":"permit_type","in":["Cuenta ajena","Cuenta propia","Estudios"]}'),
 ('renovacion-modificacion','change_type','¿Qué ha cambiado desde la concesión?','','select','["Empleo o empleador","Actividad propia","Situación familiar","Medios económicos","Estudios","Nada relevante","Otro/no lo sé"]',5,'{"key":"expiry","not_equals":"No lo sé"}'),
 ('renovacion-modificacion','open_notice','¿Tienes un requerimiento o resolución pendiente de contestar?','','select','["Sí","No","No lo sé"]',6,'{}'),
 ('arraigo-circunstancias','protection_status','¿Has solicitado protección internacional y sigue pendiente de resolución firme?','','select','["Sí","No","No lo sé"]',3,'{}'),
 ('arraigo-circunstancias','residence_authorization','¿Eres titular actualmente de una autorización de estancia o residencia?','','select','["Sí","No","No lo sé"]',4,'{}'),
 ('arraigo-circunstancias','employment_evidence','¿Dispones de contrato o propuesta laboral?','','select','["Sí","No","En preparación"]',5,'{"key":"exception_type","equals":"Arraigo sociolaboral"}'),
 ('arraigo-circunstancias','training_evidence','¿Tienes matrícula, admisión o compromiso de formación?','','select','["Sí","No","En preparación"]',6,'{"key":"exception_type","equals":"Arraigo socioformativo"}'),
 ('arraigo-circunstancias','family_evidence','¿Qué vínculo familiar podrías acreditar?','','select','["Cónyuge/pareja","Hijo/a","Padre/madre","Ninguno","No lo sé"]',7,'{"key":"exception_type","in":["Arraigo familiar","Arraigo social"]}'),
 ('nacionalidad-residencia','origin_nationality','¿Cuál es tu nacionalidad de origen?','Se pregunta porque el plazo legal puede variar según la nacionalidad y circunstancias.','text','[]',3,'{}'),
 ('nacionalidad-residencia','residence_start','¿Desde qué fecha tienes residencia legal en España?','','date','[]',4,'{}'),
 ('nacionalidad-residencia','absences','¿Has tenido ausencias prolongadas fuera de España durante el periodo de residencia?','','select','["Sí","No","No lo sé"]',5,'{}'),
 ('nacionalidad-residencia','ccse_status','¿Cuál es tu situación respecto a la prueba CCSE?','','select','["Aprobada","Pendiente","Posible dispensa","No lo sé"]',6,'{}'),
 ('nacionalidad-residencia','dele_status','¿Cuál es tu situación respecto a la prueba DELE?','','select','["Aprobada","No exigible por mi nacionalidad","Pendiente","Posible dispensa","No lo sé"]',7,'{}'),
 ('otros-tramites','other_location','¿En qué provincia se realizaría el trámite?','No introduzcas dirección postal ni datos personales.','text','[]',3,'{}'),
 ('otros-tramites','other_notice_date','Si hay notificación, ¿qué fecha figura como notificación?','','date','[]',4,'{"key":"notice","equals":"Sí"}'),
 ('otros-tramites','other_previous_step','¿Has presentado ya una solicitud relacionada?','','select','["Sí","No","No lo sé"]',5,'{}')
) as v(slug,key,question,explanation,kind,options,ord,condition) on p.slug=v.slug
on conflict(procedure_id,requirement_key) do nothing;

with p as (select id,slug from public.ext_procedures)
insert into public.ext_steps(procedure_id,step_order,title,instructions,responsible_party,official_destination,deadline_rule,warning)
select p.id,v.ord,v.title,v.instructions,v.responsible,v.destination,v.deadline,v.warning
from p join (values
 ('residencia-trabajo',3,'Verificar tasas y formularios','Localizar la tasa y el formulario que correspondan a la modalidad y a la fase del procedimiento.','Solicitante','Sede electrónica / Oficina de Extranjería','Antes de presentar','No reutilizar modelos de otra autorización.'),
 ('residencia-trabajo',4,'Presentar y seguir el expediente','Presentar por el canal habilitado y conservar justificante, número de expediente y comunicaciones.','Persona legitimada','Sede electrónica / Oficina de Extranjería / Consulado','Según la modalidad','La presentación no garantiza concesión.'),
 ('familiares',3,'Comprobar formalidades del vínculo','Revisar certificados, apostilla/legalización, traducción y cualquier prueba de dependencia o convivencia aplicable.','Solicitante','Registro civil / autoridad emisora','Antes de presentar','El documento y su formalidad dependen del país y del vínculo.'),
 ('familiares',4,'Determinar efectos tras la concesión','Verificar si procede visado, entrada, alta, TIE y derechos asociados al régimen concedido.','Solicitante y familiar','Consulado / Oficina de Extranjería','Tras resolución','No asumir que todos los regímenes producen los mismos efectos.'),
 ('estudios',3,'Revisar plazo y documentación consular','Comprobar si se requiere visado y el plazo mínimo de presentación en el supuesto concreto.','Solicitante','Consulado / Oficina de Extranjería','Antes del inicio del programa','No aplicar plazos de visado a solicitudes presentadas desde España sin verificar el supuesto.'),
 ('estudios',4,'Comprobar condiciones durante la estancia','Revisar duración, prórroga, TIE y límites de actividad laboral que correspondan.','Solicitante','Oficina de Extranjería','Durante la vigencia','La autorización de estudios no es equivalente a residencia y trabajo general.'),
 ('renovacion-modificacion',3,'Comprobar documentación y tasas','Preparar las pruebas específicas y el formulario/tasa de la autorización que se pretende renovar o modificar.','Solicitante','Sede electrónica / Oficina de Extranjería','Dentro de la ventana legal','Las reglas cambian según la autorización de origen.'),
 ('renovacion-modificacion',4,'Presentar y conservar justificante','Presentar y revisar los efectos de la solicitud sobre la vigencia de la autorización anterior.','Persona legitimada','Sede electrónica / Oficina de Extranjería','Plazo específico','No dar por prorrogada una autorización sin comprobar la norma aplicable.'),
 ('arraigo-circunstancias',3,'Comprobar impedimentos y reglas transitorias','Examinar protección internacional pendiente, autorizaciones vigentes, antecedentes y disposiciones transitorias aplicables.','Solicitante y profesional','Oficina de Extranjería','Antes de valorar la solicitud','Las disposiciones transitorias pueden tener plazos cerrados o requisitos propios.'),
 ('arraigo-circunstancias',4,'Acreditar el requisito específico','Preparar contrato, formación, vínculo u otra prueba que corresponda a la modalidad.','Solicitante / empleador / centro','Oficina de Extranjería','Según modalidad','No mezclar requisitos de distintas modalidades.'),
 ('nacionalidad-residencia',3,'Preparar certificados y pruebas','Comprobar vigencia, apostilla/legalización, traducción y posibles dispensas de cada certificado o prueba.','Solicitante','Ministerio de Justicia','Antes de presentar','La lista documental puede variar por edad, nacionalidad y circunstancias.'),
 ('nacionalidad-residencia',4,'Presentar y seguir la solicitud','Presentar por el canal oficial y conservar justificante para seguimiento del expediente.','Solicitante/representante habilitado','Ministerio de Justicia','Según convocatoria y normativa','No confundir resguardo de presentación con concesión.'),
 ('otros-tramites',3,'Revisar notificación y cómputo de plazo','Si hay requerimiento o resolución, leer íntegramente el acto y verificar fecha de notificación y plazo de respuesta.','Solicitante y profesional','Órgano que dictó el acto','Prioridad inmediata si hay plazo','No iniciar un trámite distinto sin revisar el plazo abierto.'),
 ('otros-tramites',4,'Completar actuación y guardar justificantes','Realizar cita, presentación o aportación documental y guardar el resguardo.','Solicitante','Sede / Oficina competente','Según trámite','El NIE es identificador y no equivale a autorización de residencia.')
) as v(slug,ord,title,instructions,responsible,destination,deadline,warning) on p.slug=v.slug
on conflict(procedure_id,step_order) do nothing;

commit;