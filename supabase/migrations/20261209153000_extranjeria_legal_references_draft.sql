begin;
insert into public.ext_sources(id,title,source_group,source_type,source_url,enabled,check_interval_minutes)
values
 ('boe-rd316-2026','BOE · Real Decreto 316/2026','Modificaciones reglamentarias','official','https://www.boe.es/eli/es/rd/2026/04/14/316',true,1440),
 ('boe-ts-2026-19632','BOE · Sentencia del Tribunal Supremo 8/07/2026','Jurisprudencia','official','https://www.boe.es/buscar/doc.php?id=BOE-A-2026-19632',true,1440),
 ('sem-instrucciones','Ministerio · Instrucciones SEM','Criterios administrativos','official','https://www.inclusion.gob.es/es/web/migraciones/instrucciones',true,1440),
 ('boe-codigo-civil','BOE · Código Civil','Nacionalidad','official','https://www.boe.es/buscar/act.php?id=BOE-A-1889-4763',true,1440)
on conflict(id) do update set title=excluded.title,source_url=excluded.source_url,enabled=true;

update public.ext_sources set source_url='https://www.boe.es/buscar/act.php?id=BOE-A-2024-24099&p=20260922&tn=2'
where id='boe-reglamento';

insert into public.ext_citations(procedure_id,source_id,article_ref,exact_quote,legal_effect,source_url,legal_review_status,hash_current,quote_current)
select p.id,v.source_id,v.article_ref,null,v.effect,v.url,'pending_review',false,false
from public.ext_procedures p
join (values
 ('residencia-trabajo','boe-reglamento','Arts. 72–81 · residencia y trabajo por cuenta ajena','Identifican definición, autorización inicial, requisitos, procedimiento, cambio de empleador y renovación. Debe revisarse la modalidad concreta y redacción consolidada.','https://www.boe.es/buscar/act.php?id=BOE-A-2024-24099&p=20260922&tn=2'),
 ('residencia-trabajo','boe-reglamento','Arts. 82–87 · residencia y trabajo por cuenta propia','Regulan autorización inicial, requisitos, procedimiento y renovación por cuenta propia. No trasladar automáticamente reglas de cuenta ajena.','https://www.boe.es/buscar/act.php?id=BOE-A-2024-24099&p=20260922&tn=2'),
 ('familiares','boe-reglamento','Arts. 93–97 · familiares de personas con nacionalidad española','Régimen específico, ámbito familiar, requisitos, acreditación y procedimiento; comprobar relación y situación actual.','https://www.boe.es/buscar/act.php?id=BOE-A-2024-24099&p=20260922&tn=2'),
 ('familiares','boe-reglamento','Arts. 65–71 · reagrupación familiar del régimen general','Régimen distinto al de familiares de españoles y al régimen comunitario.','https://www.boe.es/buscar/act.php?id=BOE-A-2024-24099&p=20260922&tn=2'),
 ('familiares','boe-ts-2026-19632','Sentencia TS 8/07/2026 · nulidad parcial de preceptos del Reglamento','La sentencia declara la nulidad de varios incisos, incluido el inciso final del art. 94.1.f), y afecta también a otros artículos. Comprobar el fallo íntegro antes de aplicar el texto consolidado.','https://www.boe.es/buscar/doc.php?id=BOE-A-2026-19632'),
 ('estudios','boe-reglamento','Arts. 34–36 y 52–58 · visado y estancia de larga duración por estudios','Distinguir visado, autorización inicial, requisitos y prórrogas según actividad y lugar de solicitud.','https://www.boe.es/buscar/act.php?id=BOE-A-2024-24099&p=20260922&tn=2'),
 ('renovacion-modificacion','boe-reglamento','Arts. 80–81 · renovación por cuenta ajena; arts. 86–87 · cuenta propia','Solo aplicables a las autorizaciones indicadas; cada autorización tiene su propio régimen de renovación o modificación.','https://www.boe.es/buscar/act.php?id=BOE-A-2024-24099&p=20260922&tn=2'),
 ('arraigo-circunstancias','boe-reglamento','Arts. 125–127 y 130–132 · autorizaciones por razón de arraigo','Distinguen tipos, requisitos generales y específicos, prórroga y efectos. No aplicar un requisito único a todas las modalidades.','https://www.boe.es/buscar/act.php?id=BOE-A-2024-24099&p=20260922&tn=2'),
 ('arraigo-circunstancias','boe-rd316-2026','RD 316/2026 · disposiciones adicionales 20.ª y 21.ª','Añade vías extraordinarias y reglas transitorias específicas. La disposición adicional 20.ª establecía un plazo de solicitud hasta el 30/06/2026; no presentarla como vía abierta en diciembre de 2026.','https://www.boe.es/eli/es/rd/2026/04/14/316'),
 ('arraigo-circunstancias','boe-ts-2026-19632','Sentencia TS 8/07/2026 · nulidades y alcance interpretativo','Comprobar el fallo íntegro: la sentencia declara nulidad de incisos de diversos artículos y contiene pronunciamientos interpretativos.','https://www.boe.es/buscar/doc.php?id=BOE-A-2026-19632'),
 ('nacionalidad-residencia','boe-codigo-civil','Código Civil · arts. 21–23 · adquisición de nacionalidad','Base legal general de adquisición por residencia y requisitos; plazo concreto, excepciones y documentos deben revisarse individualmente.','https://www.boe.es/buscar/act.php?id=BOE-A-1889-4763'),
 ('otros-tramites','boe-reglamento','Reglamento de Extranjería · precepto específico pendiente según trámite','NIE, TIE, certificados y citas no constituyen una única autorización; identificar norma y formulario específico.','https://www.boe.es/buscar/act.php?id=BOE-A-2024-24099&p=20260922&tn=2')
) as v(slug,source_id,article_ref,effect,url) on p.slug=v.slug
where not exists(select 1 from public.ext_citations c where c.procedure_id=p.id and c.document_id is null and c.article_ref=v.article_ref);
update public.ext_citations set source_url='https://www.boe.es/buscar/act.php?id=BOE-A-2024-24099&p=20260922&tn=2' where source_id='boe-reglamento';
commit;