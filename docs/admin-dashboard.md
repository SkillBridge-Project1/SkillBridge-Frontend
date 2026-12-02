# SkillBridge Administrator Frontend Console (STEP 10)

## 1. Separated Layout, Routing & Bundle Isolation
- Administrator pages live under `/admin/*` using a dedicated dark-slate [AdminLayout](file:///c:/Users/Md%20Juyel%20Rana/Desktop/Web%20Programming%20Project/SkillBridge/frontend/src/layouts/AdminLayout.tsx) separate from the member `DashboardLayout`.
- Routes are guarded by `AdminProtectedRoute` and `AdminGuestOnlyRoute` (`src/routes/RouteGuards.tsx`) and lazy-loaded in `src/routes/AppRouter.tsx` so public visitors do not download admin views.
- The member sidebar footer renders an **Admin Console** link strictly when `user.role === 'ADMIN'`.

## 2. Implemented Admin Modules & Routes
- `/admin/login`: Dedicated administrator sign-in page reusing backend JWT & refresh token rotation, rejecting non-admin members cleanly.
- `/admin`: 20 database-driven KPI cards, 8 trend/category/rating charts, date-range selector (`7d`, `30d`, `90d`, `custom`), demo-data toggle, moderation queue summary, and recent activity feed.
- `/admin/members`, `/admin/members/:id`: Member directory, search/filter/sort, credit & skill inspection, reason-required suspension, and reactivation.
- `/admin/skills`, `/admin/skills/:id`, `/admin/categories`: Featured management, skill hide/restore moderation, and category CRUD & activation control.
- `/admin/matches`, `/admin/matches/:id`, `/admin/learning-requests`, `/admin/learning-requests/:id`: Reciprocal match monitoring/invalidation and read-only arrangement inspection.
- `/admin/credits`, `/admin/credits/transactions`, `/admin/credits/adjustments`, `/admin/credits/members/:id`: Balances vs historical totals, searchable ledger, safe CSV export, read-only reconciliation, and password-confirmed credit adjustments.
- `/admin/disputes`, `/admin/disputes/:id`: Case claiming, under-review triage, transactional refund/release/zero-balance settlement, and dismissal.
- `/admin/sessions`, `/admin/sessions/:id`, `/admin/videos`, `/admin/videos/:id`, `/admin/reviews`, `/admin/reviews/:id`, `/admin/reports`, `/admin/reports/:id`: Full session cancellation (omitting meeting URLs in list view), scoped video moderation, review moderation with reputation recalculation, and unified abuse report queue.
- `/admin/announcements`, `/admin/settings`, `/admin/audit-logs`, `/admin/system-health`, `/admin/profile`, `/admin/settings/security`.

## 3. Member Integrations & Cache Safety
- Account-scoped query keys (`adminKeys.scoped(adminId)`) automatically purge `['admin']` and `['announcements']` on logout, login, or password rotation.
- Real-time `SocketProvider` subscriptions handle `admin:moderation-summary-updated`, `announcement:published`, `credit:adjusted`, `dispute:updated`, and `account:status-updated`.
- Public/member `AnnouncementBanner` uses standalone [`src/features/platform/usePlatformQuery.ts`](../src/features/platform/usePlatformQuery.ts) so guest pages do not download admin query hooks or admin bundle chunks, while confidential `ReportTargetModal` triggers remain scoped to authenticated member views.
