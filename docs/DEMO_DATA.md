# AssetFlow Internal Training Dataset

This dataset is **100% fictional** and exists only to make a product demonstration feel like a real operating company. The names, emails, vendors, serial numbers, financial values, incidents, requests, and documents are synthetic showcase data.

## Headline metrics

| Metric | Demo value |
|---|---:|
| Serialized assets | 84 |
| Assigned | 60 |
| Available | 15 |
| Maintenance | 4 |
| Retired | 4 |
| Lost / missing | 1 |
| Acquisition value | ~IDR 1.23B |
| Employees | 24 |
| Asset requests | 12 |
| Maintenance tickets | 9 |
| Stock items | 15 |
| Vendors | 9 |
| Locations | 6 |

The portfolio intentionally creates visible management signals: pending approvals, open maintenance, low stock, warranty watch, a missing asset, historical returns, multiple vendors, and cross-office ownership.

## Fictional organization

**Nusantara Digital Group** is presented as a multi-function Indonesian technology company with teams across IT & Security, Sales, Engineering, Finance, People, Product, Operations, Marketing, Legal, Procurement, Data, and Customer Success.

Locations include Jakarta HQ, Bandung Collaboration Hub, Surabaya Branch, Remote Employee, IT Storage & Staging, and a Primary Data Center.

## Recommended 8–10 minute internal training

1. **Dashboard** — show 84 assets, portfolio utilization, IDR asset value, approval pressure, maintenance pressure, warranty watch, low stock, and the lost-asset signal.
2. **Assets** — search `MacBook`, filter by status, and open `AST-001001`.
3. **Asset Detail** — show ownership, value, warranty, PO, four attached documents, QR label, and lifecycle history with a prior maintenance event.
4. **Assignments** — show current custody records and historical returned assets.
5. **Requests** — show submitted, approved, fulfilled, rejected, and cancelled examples. Emphasize that an approved request can be fulfilled with an available asset.
6. **Maintenance** — open the queue and highlight diagnosis, waiting approval, in-repair, and completed tickets with estimate vs actual cost.
7. **Stock / Consumables** — show low-stock warnings for adapters, headsets, batteries, cable ties, and SSD spares.
8. **Employees** — demonstrate asset accountability by employee and department.
9. **Audit Log** — show traceability of assignments, approvals, maintenance, stock adjustment, and configuration changes.
10. **Administration** — show Super Admin, Asset Admin, Viewer, linked employee accounts, plan controls, and tenant context.

## Strong demo records

### AST-001001 — MacBook Pro 14 M3
Use this as the hero asset. It includes:
- active employee custody;
- purchase value and PO reference;
- warranty information;
- invoice, BAST, warranty-service report, and asset-photo placeholders;
- previous keyboard maintenance;
- return-to-service and reassignment history;
- printable QR label.

### Maintenance queue
Use these active examples:
- battery service diagnosis;
- Samsung monitor panel repair;
- critical network PoE issue waiting approval;
- projector inspection.

### Request queue
The request list includes four submitted items, three approved items ready for fulfillment, three fulfilled examples, one rejected request, and one cancelled request. This lets you demonstrate the complete workflow without manually creating data during a sales meeting.

## Preview mode

Keep:

```env
ASSETFLOW_DEMO_MODE=true
```

Preview login remains:

```text
admin@assetflow.local
Demo123!
```

Preview mutations are intentionally non-persistent. Refreshing the application restores the pristine showcase dataset, which is useful for repeated product demonstrations.

## Supabase-backed showcase

For a persistent demo environment:

1. Apply `supabase/migrations/001_assetflow.sql`.
2. Apply `supabase/migrations/002_saas_multitenant.sql`.
3. Create/login a test admin and associate that profile with the migration-created default organization if needed.
4. Run `supabase/showcase_seed.sql`.
5. Set `ASSETFLOW_DEMO_MODE=false` and configure the Supabase environment variables.

> `showcase_seed.sql` deletes and rebuilds operational data in the default demo organization. Never run it in a real customer tenant.
