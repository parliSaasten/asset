# AssetFlow Internal v3.4 — UAT Fixes (20 November 2026)

This patch is based on **v3.3.1 Employee Fix**, preserving Next.js, Supabase Auth, PostgreSQL, tenant isolation, existing assets, and prior migrations 001–004. **Run migration 005 only** after verifying 001–004 applied.

## UAT disposition and acceptance checks

| # | UAT finding | v3.4 change | Expected UAT |
|---|---|---|---|
| 1 | No employee edit/delete | Inline Edit; archive employee | Edit data, refresh; archived employee stays in audit and can be filtered/restored |
| 2 | Missing filter/sort/bulk/status/error notification in Employees | Client-side name/email/code search; department/status filters; sort; select-many; archive; redirect banners; friendly duplicate errors | Search+sort; archive 2 unassigned records; try duplicate code and verify error banner |
| 3 | No edit/delete/feedback in Locations | Inline edit; safe delete RPC and success/error banners | Edit location; delete unused location; deletion of location with assets is blocked |
| 4 | No edit/delete/feedback in Categories | Inline edit; safe delete RPC and success/error banners | Edit category; delete unused category; deletion of used category is blocked |
| 5 | No photo upload/initial assignment on Create Asset | Private photo upload (JPEG/PNG/WebP ≤4MB); employee selection; DB RPC to register+assign atomically; signed photo view | Add asset with photo and employee, verify picture, Assigned status, assignment history and persistence |
| 6 | Assignment menu has no operations | Forms to Assign available assets, Return assigned assets, Transfer to a new employee; BAST links and complete history | Assign → print BAST → transfer → return; verify status and event history |
| 7 | Notification shows red dot without notifications | SSR unread counter; dot only when unread >0; mark read / mark all; empty state | Zero unread = no dot, create unread = dot, mark all read = dot gone |

## Data integrity and delete policy

- Employee *Delete* is implemented as **archive (`employees.active=false`)**, not physical deletion, to retain BAST, assignments, issue reports and audit history. An employee **cannot be archived** while owning an assigned asset or being connected to an active login profile. Transfer/return assets and disable linked login first.
- Location and Category are permanently deleted **only if not referenced**; the database RPC uses row locking and checks references. A used category/location returns an error banner without clearing associated records.
- Registration **with initial assignment** uses `register_asset_and_assign` RPC for a single transaction (includes asset, assignment, events and audit). Photo storage is a separate operation because Supabase Storage is external to the database transaction. If photo storage fails, registration remains saved and a clear warning directs re-upload from Asset Detail.
- Photo files are stored in existing **private** `asset-files` bucket; download uses an authenticated route and short-lived signed URL. No public URL stored in asset table.
- Migration 005 is additive and does not drop old tables, delete users, or reset the asset sequence.

## UAT cases — recommended execution order

1. **Create employee** with new code → see success. Try duplicate code → warning. Edit name + department → refresh; confirm persistence.
2. Create two employee records with no assigned asset or login → select both → archive → filter Archived and confirm names appear. Attempt to archive employee with an assigned asset → blocked; data intact.
3. Add a new location and category → success banners; edit both → updated banners; attempt to delete ones in use → blocked. Delete unused ones → success.
4. Create an asset with a JPEG/PNG/WebP ≤4MB and select an active employee → photo visible in list/detail; status Assigned; assignment in custody. Try invalid file >4 MB → field-level validation warning.
5. Assign a different available asset from Serah Terima → print BAST → transfer → return. Verify custody and timeline.
6. Observe no red dot with zero notifications. Create a real unread notification for your profile in Supabase or through the existing daily cron, refresh → dot. Mark as read/all → no dot.
7. Repeat on mobile viewport (390px) for employee search filters, details and assignment forms.
8. Repeat access with a `viewer` account and confirm it **cannot** invoke admin mutations (RLS and server guard).

## Remaining checks before office rollout

The delivered artifact has **static syntax and import verification**, but this environment cannot run a full `npm install` / `next build` against npm registry or execute against your Supabase tenant. Run `npm install`, `npm run validate`, `npm run typecheck`, `npm run build` and the UAT cases above on a **staging** Supabase database. A successful source parse is **not** evidence of production readiness.
