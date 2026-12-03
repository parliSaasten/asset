# Architecture

```text
Browser / Mobile Web
        |
        v
Next.js App Router
  |           |
  |           +-- Server Actions / Route Handlers
  |
  +-- Supabase SSR Auth (secure cookie)
              |
              v
       Supabase PostgreSQL
       + Row Level Security
       + tenant organization_id
       + transactional RPCs
              |
              +-- Private Supabase Storage
              |
              +-- Auth / email flows
```

## Tenant boundary
`profiles.organization_id` identifies the organization for the current authenticated user. `current_organization_id()` is used by PostgreSQL RLS policies. Business tables contain `organization_id`, and writes require an organization match. This is the principal data-isolation control.

## High-integrity operations
Assignment, return and inventory quantity adjustment use PostgreSQL functions with row locks/atomic updates so lifecycle history cannot diverge from the asset state under normal application use.

## Server-only secrets
`SUPABASE_SERVICE_ROLE_KEY` is used only for controlled administrative provisioning and cron operations. It must never be exposed via a `NEXT_PUBLIC_*` variable.
