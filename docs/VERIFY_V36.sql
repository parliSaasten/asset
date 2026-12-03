-- READ ONLY. Run AFTER migration 007.
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema='public' AND table_name='employees' AND column_name='photo_path';

SELECT id, name, public, file_size_limit, allowed_mime_types
FROM storage.buckets WHERE id='asset-files';

SELECT count(*) AS employee_count, count(photo_path) AS employee_with_photo
FROM public.employees;
