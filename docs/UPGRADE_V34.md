# Upgrade AssetFlow v3.3.1 → v3.4 (Windows + Supabase)

1. **Back up** your Supabase database and copy your existing `v3.3.1` project. Avoid running migrations on the only live copy before UAT.
2. Extract `AssetFlow_Internal_UAT_Fixes_v3.4.zip` to a **new folder**. Do not overwrite your old version.
3. Copy `.env.local` from the working previous project into the v3.4 folder. Never share `SUPABASE_SERVICE_ROLE_KEY`.
4. In Supabase SQL Editor, run **only** `supabase/migrations/005_uat_operational_fixes.sql`. Earlier migrations `001` to `004` must already have succeeded. This migration adds `assets.image_path` and four authenticated RPCs. Do not re-run other migrations or demo seed on existing company data.
5. In VS Code PowerShell:

   ```powershell
   npm install
   npm run validate
   npm run typecheck
   npm run build
   npm run dev
   ```

6. Log in with your existing Supabase account. Confirm `ASSETFLOW_DEMO_MODE=false` in `.env.local`.
7. Verify each of the seven findings using `docs/UAT_V34_FIXES.md`.
8. If a runtime error occurs, capture the full Next.js terminal error (including PostgreSQL `code` and `message`) rather than blindly changing schema. The old v3.3.1 app remains available for rollback; migration 005 is additive, but SQL routine updates should be reviewed separately if reverting SQL.

## Required Supabase facilities

- Storage bucket **`asset-files`**, configured by earlier migrations, must exist and be **private**.
- Supabase Authentication and `public.profiles` must be working.
- RLS policies in migrations 002–004 must remain enabled.
- No direct service-role key or access secret should be exposed to browsers.

## Read-only database verification

After migration, run `docs/VERIFY_V34.sql`. It should show `image_path` on `public.assets` and the four new RPC names.
