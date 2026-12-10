-- These complementary models remain publicly available and are not one-time paid modules.
update private.module_catalog
set is_active=false,updated_at=now()
where module_key in ('modelo111','modelo115','modelo180','modelo190','modelo347','modelo349','modelo390','modelo720');
