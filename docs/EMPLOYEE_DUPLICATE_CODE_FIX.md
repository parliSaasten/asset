# Employee Code duplicate handling — v3.3.1

## Why the previous version showed an HTTP 500
`createEmployeeAction()` threw an unhandled PostgREST error when a new employee reused an existing `employee_code` in the same organization. PostgreSQL rejected it via `employees_org_code_uidx` (SQLSTATE 23505).

## What changed
- `employee_code` is trimmed and normalized to uppercase for new records.
- Duplicate `employee_code` displays a readable message on `/employees`.
- Duplicate `email` also displays a readable message.
- All other errors still surface for investigation.
- Existing rows, role policies, migration scripts, and unique constraints are unchanged.
- **No database migration is required for this patch.**

## Quick test
1. Open Employees as IT Admin.
2. Try adding a new employee with an already-used Employee Code.
3. Expect an inline warning and no HTTP 500.
4. Use an unused code, such as `EMP-021` (only if available).
5. Expect success and new row in the directory.

## Useful SQL (Supabase SQL Editor, do not share this output publicly)
```sql
SELECT employee_code, full_name, department
FROM public.employees
ORDER BY employee_code;
```

For existing lowercase/mixed-case codes, normalize carefully after reviewing potential collisions. This patch does not rewrite existing data.
