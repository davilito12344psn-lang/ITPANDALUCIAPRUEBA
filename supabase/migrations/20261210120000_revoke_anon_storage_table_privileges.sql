-- Reduce anonymous access to Storage's SQL tables independently of RLS.
-- No public buckets exist at audit time; any future public bucket requires review.
REVOKE ALL PRIVILEGES ON TABLE storage.objects FROM anon;
REVOKE ALL PRIVILEGES ON TABLE storage.buckets FROM anon;

DO $$
DECLARE
  objects_rls boolean;
  buckets_rls boolean;
BEGIN
  SELECT relrowsecurity INTO objects_rls FROM pg_class WHERE oid='storage.objects'::regclass;
  SELECT relrowsecurity INTO buckets_rls FROM pg_class WHERE oid='storage.buckets'::regclass;
  IF objects_rls IS DISTINCT FROM true OR buckets_rls IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Storage hardening failed: RLS must remain enabled on objects and buckets';
  END IF;
  IF has_table_privilege('anon','storage.objects','SELECT')
     OR has_table_privilege('anon','storage.objects','INSERT')
     OR has_table_privilege('anon','storage.objects','UPDATE')
     OR has_table_privilege('anon','storage.objects','DELETE')
     OR has_table_privilege('anon','storage.buckets','SELECT')
     OR has_table_privilege('anon','storage.buckets','INSERT')
     OR has_table_privilege('anon','storage.buckets','UPDATE')
     OR has_table_privilege('anon','storage.buckets','DELETE') THEN
    RAISE EXCEPTION 'Storage hardening failed: anon retains direct table privileges';
  END IF;
  IF NOT has_table_privilege('authenticated','storage.objects','SELECT')
     OR NOT has_table_privilege('authenticated','storage.objects','INSERT')
     OR NOT has_table_privilege('authenticated','storage.buckets','SELECT') THEN
    RAISE EXCEPTION 'Storage hardening failed: authenticated Storage privileges changed unexpectedly';
  END IF;
END;
$$;
