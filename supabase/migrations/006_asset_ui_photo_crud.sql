-- AssetFlow Internal v3.5: Asset archive & photo-storage support.
-- Apply ONCE after migration 005. BACK UP the database before running.
-- Does not delete existing assets, employees, assignments or files.
BEGIN;
ALTER TABLE public.assets ADD COLUMN IF NOT EXISTS archived_at timestamptz;
ALTER TABLE public.assets ADD COLUMN IF NOT EXISTS archived_by uuid REFERENCES auth.users(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS assets_org_active_idx ON public.assets(organization_id,created_at DESC) WHERE archived_at IS NULL;

-- Photo UAT: the original bucket did not allow image/webp despite the form accepting it.
UPDATE storage.buckets
SET allowed_mime_types=CASE
 WHEN allowed_mime_types IS NULL THEN NULL
 WHEN 'image/webp'=ANY(allowed_mime_types) THEN allowed_mime_types
 ELSE array_append(allowed_mime_types,'image/webp') END
WHERE id='asset-files';

CREATE OR REPLACE FUNCTION public.archive_asset(p_asset_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path=public,pg_temp AS $$
DECLARE v_org uuid; v_asset public.assets%ROWTYPE;
BEGIN
 IF NOT public.can_manage_assets() THEN RAISE EXCEPTION 'IT Admin permission required'; END IF;
 v_org:=public.current_organization_id();
 SELECT * INTO v_asset FROM public.assets WHERE id=p_asset_id AND organization_id=v_org FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Asset not found in this organization'; END IF;
 IF v_asset.archived_at IS NOT NULL THEN RAISE EXCEPTION 'Asset already archived'; END IF;
 IF v_asset.status NOT IN ('available','retired','lost') OR v_asset.assigned_to IS NOT NULL
 THEN RAISE EXCEPTION 'Return asset and finish maintenance before archiving'; END IF;
 IF EXISTS (SELECT 1 FROM public.asset_assignments WHERE organization_id=v_org AND asset_id=p_asset_id AND returned_at IS NULL)
 THEN RAISE EXCEPTION 'Open assignment must be closed first'; END IF;
 UPDATE public.assets SET archived_at=now(),archived_by=auth.uid(),updated_by=auth.uid()
 WHERE id=p_asset_id AND organization_id=v_org;
 INSERT INTO public.audit_logs(organization_id,actor_id,entity_type,entity_id,action,metadata)
 VALUES(v_org,auth.uid(),'asset',p_asset_id,'archive',jsonb_build_object('asset_tag',v_asset.asset_tag));
END;
$$;

CREATE OR REPLACE FUNCTION public.restore_asset(p_asset_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path=public,pg_temp AS $$
DECLARE v_org uuid; v_asset public.assets%ROWTYPE;
BEGIN
 IF NOT public.can_manage_assets() THEN RAISE EXCEPTION 'IT Admin permission required'; END IF;
 v_org:=public.current_organization_id();
 SELECT * INTO v_asset FROM public.assets WHERE id=p_asset_id AND organization_id=v_org FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Asset not found in this organization'; END IF;
 IF v_asset.archived_at IS NULL THEN RAISE EXCEPTION 'Asset is not archived'; END IF;
 UPDATE public.assets SET archived_at=NULL,archived_by=NULL,updated_by=auth.uid()
 WHERE id=p_asset_id AND organization_id=v_org;
 INSERT INTO public.audit_logs(organization_id,actor_id,entity_type,entity_id,action,metadata)
 VALUES(v_org,auth.uid(),'asset',p_asset_id,'restore',jsonb_build_object('asset_tag',v_asset.asset_tag));
END;
$$;

-- A direct API call must not assign/update the operational state of an archived record.
CREATE OR REPLACE FUNCTION public.prevent_archived_asset_operations()
RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_temp AS $$
BEGIN
 IF OLD.archived_at IS NOT NULL AND NEW.archived_at IS NOT NULL
    AND (NEW.status IS DISTINCT FROM OLD.status OR NEW.assigned_to IS DISTINCT FROM OLD.assigned_to)
 THEN RAISE EXCEPTION 'Archived asset must be restored before operational changes'; END IF;
 RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS prevent_archived_asset_ops ON public.assets;
CREATE TRIGGER prevent_archived_asset_ops BEFORE UPDATE ON public.assets
 FOR EACH ROW EXECUTE FUNCTION public.prevent_archived_asset_operations();

REVOKE ALL ON FUNCTION public.archive_asset(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.restore_asset(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.archive_asset(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.restore_asset(uuid) TO authenticated;
COMMIT;
