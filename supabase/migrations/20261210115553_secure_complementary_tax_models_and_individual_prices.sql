-- Add individually purchasable complementary tax models and align included plans.
insert into private.module_catalog(module_key,module_name,description,feature_code,price_cents,currency,access_term,is_active) values
 ('modelo111','Modelo 111 · Retenciones','Cálculo y revisión de retenciones de trabajo, profesionales y otras rentas.','modelo111',299,'EUR','lifetime',true),
 ('modelo115','Modelo 115 · Alquileres','Cálculo de retenciones por arrendamiento de inmuebles urbanos.','modelo115',299,'EUR','lifetime',true),
 ('modelo180','Modelo 180 · Resumen anual','Conciliación anual de bases y retenciones de los modelos 115.','modelo180',299,'EUR','lifetime',true),
 ('modelo190','Modelo 190 · Resumen anual','Conciliación anual de retenciones del modelo 111 por bloques.','modelo190',399,'EUR','lifetime',true),
 ('modelo390','Modelo 390 · Resumen anual IVA','Conciliación anual de IVA con los resultados de los modelos 303.','modelo390',399,'EUR','lifetime',true),
 ('modelo347','Modelo 347 · Terceros','Comprobación de umbral anual por cliente o proveedor.','modelo347',399,'EUR','lifetime',true),
 ('modelo720','Modelo 720 · Bienes en el extranjero','Comprobación de límites por bloques de bienes en el extranjero.','modelo720',499,'EUR','lifetime',true),
 ('modelo349','Modelo 349 · Intracomunitarias','Comprobación de periodicidad y umbral de operaciones intracomunitarias.','modelo349',399,'EUR','lifetime',true)
on conflict(module_key) do update set module_name=excluded.module_name,description=excluded.description,feature_code=excluded.feature_code,price_cents=excluded.price_cents,currency='EUR',access_term='lifetime',is_active=true,updated_at=now();

insert into private.plan_entitlements(plan_code,feature_code) values
 ('premium','modelo720'),
 ('autonomo','modelo111'),('autonomo','modelo115'),('autonomo','modelo180'),('autonomo','modelo190'),('autonomo','modelo390'),('autonomo','modelo347'),('autonomo','modelo349'),('autonomo','modelo720'),
 ('profesional','modelo111'),('profesional','modelo115'),('profesional','modelo180'),('profesional','modelo190'),('profesional','modelo390'),('profesional','modelo347'),('profesional','modelo349'),('profesional','modelo720'),
 ('gestoria','modelo111'),('gestoria','modelo115'),('gestoria','modelo180'),('gestoria','modelo190'),('gestoria','modelo390'),('gestoria','modelo347'),('gestoria','modelo349'),('gestoria','modelo720')
on conflict do nothing;
