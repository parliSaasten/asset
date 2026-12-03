-- Read-only verifier, safe to run after applying migration 006.
SELECT column_name,data_type
FROM information_schema.columns
WHERE table_schema='public' AND table_name='assets'
  AND column_name IN ('image_path','archived_at','archived_by')
ORDER BY column_name;

SELECT p.proname,pg_get_function_identity_arguments(p.oid) AS arguments
FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
WHERE n.nspname='public' AND p.proname IN ('archive_asset','restore_asset');

SELECT id, public, file_size_limit, allowed_mime_types
FROM storage.buckets WHERE id='asset-files';

SELECT COUNT(*) AS total_assets,
       COUNT(*) FILTER (WHERE archived_at IS NULL) AS active_assets,
       COUNT(*) FILTER (WHERE archived_at IS NOT NULL) AS archived_assets
FROM public.assets;
