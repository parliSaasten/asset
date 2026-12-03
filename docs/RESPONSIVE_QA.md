# AssetFlow v3 — Responsive QA Matrix

Test these widths in Chrome DevTools before release.

## 1440 / 1366 desktop
- Sidebar expanded and collapsed.
- Top search, New Asset, notification, theme and profile remain aligned.
- Dashboard hero has no overflow.
- Asset table columns remain readable.
- Asset Detail operations panel remains sticky without overlapping content.
- Add/Edit forms show main form + guidance rail.

## 1024 tablet landscape
- Dashboard hero stacks gracefully.
- Asset Detail moves operational aside below/alongside main content without clipping.
- Health cards wrap to two columns.
- Forms become single main column with secondary guidance area.

## 768 tablet portrait
- Desktop sidebar is removed.
- Hamburger opens animated drawer.
- Bottom navigation appears.
- Search becomes compact icon trigger.
- Asset table becomes mobile cards.
- Content has bottom padding so navigation never covers actions.

## 390 / 430 phone
- Page heading actions wrap without overflow.
- Dashboard KPI cards remain readable.
- Asset Detail hero stacks and all four key metrics remain visible.
- Lifecycle forms are single column.
- Add/Edit form inputs are single column.
- Sticky action bar stays above bottom navigation.
- Long asset names, email addresses, serials and vendor names truncate/wrap safely.
- No horizontal body scroll.

## Interaction QA
- Theme toggle works in desktop and mobile.
- Global search opens with Ctrl/Cmd + K and mobile search trigger.
- Mobile drawer closes after route navigation.
- Bottom navigation highlights active primary route.
- QR label remains printable.
- Dark mode maintains contrast for cards, forms, status chips and tables.

## Release check

```bash
npm ci
npm run validate
npm run typecheck
npm run build
```
