-- v3.6 Internal AssetFlow: Employee portrait storage, private and tenant-scoped.
-- Apply ONCE after migration 006. Backup the database before running.
-- Does not remove or modify existing employees, accounts or assets.
BEGIN;
ALTER TABLE public.employees ADD COLUMN IF NOT EXISTS photo_path text;
COMMENT ON COLUMN public.employees.photo_path IS 'Private asset-files Storage path; never a public URL';
-- Defend against cross-tenant/cross-employee photo path substitution on direct API writes.
DO $$
BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='employees_photo_path_scope_check' AND conrelid='public.employees'::regclass) THEN
  ALTER TABLE public.employees ADD CONSTRAINT employees_photo_path_scope_check
  CHECK (photo_path IS NULL OR photo_path LIKE organization_id::text || '/employees/' || id::text || '/profile/%');
 END IF;
END $$;
-- v3.5 already allows WebP in asset-files; this is safe even if bucket defaults differ.
UPDATE storage.buckets SET allowed_mime_types=
  CASE WHEN allowed_mime_types IS NULL THEN NULL
       WHEN 'image/webp'=ANY(allowed_mime_types) THEN allowed_mime_types
       ELSE array_append(allowed_mime_types,'image/webp') END
 WHERE id='asset-files';
COMMIT;
