# AssetFlow v3.6 — Employee Photo (Create / Edit)

- Added `employees.photo_path` via non-destructive migration `007_employee_photos.sql`.
- Added upload with preview and file validation to Employee **Create** and **Edit** modal.
- Added replacement and optional removal of profile photos, with old-file cleanup only after DB update succeeds.
- Added avatar thumbnails to Employee Directory; fallback remains initials when no photo exists.
- Added authenticated `/api/employees/[id]/photo` handler returning short-lived signed URLs for IT Admin and Super Admin, with tenant verification and no public storage URL.
- Added success/partial-failure notices so photo upload errors do not hide successful employee registration.
- Preserved all v3.5 features, migration 001–006, and current Supabase data. No reset required.

# AssetFlow Internal v3.5 — UI/UX & Asset CRUD Hotfix

- Rebuilt Karyawan directory: responsive filter toolbar, correct dark-theme controls, modal create/edit, compact action bar, consistent archive flow.
- Added Asset Edit photo upload with preview, replacing the missing capability. Create uses the same preview component.
- Improved asset list actions (detail/edit), search safety, archived filter, and non-destructive archive/restore via PostgreSQL RPC.
- Fixed Supabase `asset-files` bucket to accept WebP; improved upload feedback and photo metadata handling.
- Added migration `006_asset_ui_photo_crud.sql` (apply after 005, take backup first).
- Existing assets, staff, assignments, and documents are preserved. Archive cannot process assigned or maintenance assets.

## Validation scope
Source parsing and import checks are performed locally; production database migration, upload, and role-based UAT must still be executed against the destination Supabase project.

# AssetFlow Internal v3.4 — UAT Fixes

Based on v3.3.1 Employee Fix. Internal-only Asset Management (not SaaS billing).

- **Employees:** edit, safe archive, bulk archive, filter, sort, search, create/edit/delete success and error notices. Archive requires return/transfer of assigned devices and disabled linked login account; no destructive deletion.
- **Locations / Categories:** inline edit, safe delete, clear success or blocked/duplicate messages.
- **Assets:** optional private image upload when creating, image preview in list/detail, re-upload on detail page, optional initial assignment through atomic Supabase RPC.
- **Serah Terima Aset:** operational Assign/Return/Transfer forms, active assignments and printable BAST.
- **Notifications:** fix unconditional red dot, show unread count from user's Supabase notifications, mark read/mark all, empty state.
- **Database:** adds non-destructive migration `005_uat_operational_fixes.sql`.
- **QA:** project syntax/import validator, manual staging UAT guide, read-only SQL checks.

See `docs/UPGRADE_V34.md` and `docs/UAT_V34_FIXES.md`.
