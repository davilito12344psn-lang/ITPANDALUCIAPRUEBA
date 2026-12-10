-- Individual sales are now backed by a server calculation endpoint and plan/one-time entitlements.
update private.module_catalog set is_active=true,updated_at=now()
where module_key in ('modelo111','modelo115','modelo180','modelo190','modelo390','modelo347','modelo720','modelo349');