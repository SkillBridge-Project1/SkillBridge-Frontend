# SkillBridge Frontend

Responsive React + TypeScript web application for **SkillBridge — Share Your Skills. Learn Something New.**

**Project Motto:** Learn Together, Grow Together.

## Technology Stack

- **Core:** React, TypeScript (strict mode), Vite
- **Styling & UI:** Tailwind CSS v4, Radix UI primitives (`shadcn/ui` patterns), Lucide React, Sonner
- **Routing & State:** React Router, Redux Toolkit (in-memory auth session & UI state), TanStack Query, Axios (with single-flight token refresh interceptor)
- **Forms & Validation:** React Hook Form, Zod

## Repository

- GitHub: `https://github.com/SkillBridge-Project1/SkillBridge-Frontend.git`
- Default branch: `main`

## Environment Setup

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Verify `VITE_API_BASE_URL=http://localhost:5000/api/v1` matches your running backend.

## Installation & Commands

```bash
npm install
npm run dev        # Start Vite dev server at http://localhost:5173
npm run typecheck  # Strict TypeScript check
npm run lint       # Run ESLint
npm test           # Run the Vitest suite once (npm run test:watch to re-run on change)
npm run build      # Typecheck + production Vite bundle
npm run preview    # Preview production bundle locally
```

## Continuous Integration

`.github/workflows/ci.yml` runs lint, the Vitest suite and the production build (which includes the strict typecheck) on every push to `main` and every pull request.

## Current Development Status

**STEP 01 Completed:** Complete 11-section responsive homepage, Explore Skills, Skill Detail, public information pages, and live Categories/Skills API integration.

**STEP 02 Completed:** Real Login (`/login`) and Registration (`/register`), in-memory Redux JWT + HttpOnly refresh bootstrap, Axios 401 refresh interceptor, dynamic Navbar, Member Dashboard (`/dashboard`), My Profile (`/dashboard/profile`), Settings (`/dashboard/settings`), and Public Profile (`/users/:id`).

**STEP 03 Completed:**
- My Skills management dashboard (`/dashboard/my-skills`) with live summary counts, type/status tabs, filters, status toggling, and archive confirmation dialog
- Multi-section Create Skill (`/dashboard/my-skills/create`) and Edit Skill (`/dashboard/my-skills/:id/edit`) pages reusing `SkillForm` with adaptive labels for `SHARED` vs `NEEDED` skills, tag chips, and learning objectives
- Upgraded Explore Skills (`/explore-skills`) with URL-synchronized debounced search, category/type/level/learning method filters, sorting, and pagination
- Upgraded Skill Details (`/skills/:id`) showing learning objectives, prerequisites, preferred learning method, estimated duration, owner actions, and related active skills
- Dashboard overview and Public Member Profile (`/users/:id`) displaying real active shared and needed skills

**STEP 04 Completed:**
- Reciprocal Skill Matches workspace (`/dashboard/matches`) with summary metrics (`Total Active Matches`, `Pending Your Decision`, `Mutually Accepted`), status tabs (`All Matches`, `New Matches`, `Accepted Matches`, `Dismissed`, `History`), debounced search/sorting, pagination, and rate-limited `Refresh Matches` trigger
- Detailed Match View (`/dashboard/matches/:id`) displaying why members matched, visual two-way `SkillExchangePreview` (`You Teach` / `You Learn`), participant decision indicators, peer profile preview, and Accept / Dismiss actions
- Persistent Notification Center: `NotificationBell` and `NotificationDropdown` in `Navbar` and `DashboardLayout` header, plus full Notifications page (`/dashboard/notifications`) with All / Unread tabs, type filter, mark-read, mark-all-read, delete, and deep-linking to matched pairs
- Foreground notification polling (`25s` interval when Socket.IO is disconnected; disabled while live Socket.IO is connected, with real-time push via `SocketProvider`, window focus refetch, and TanStack Query caches cleared on auth changes)
- Dashboard Overview integration showing live match & notification metrics and `Find My Matches` CTA on the homepage (`SkillExchangeSection`)

**STEP 05 Completed:**
- Activated one-way **Request to Learn** (`SHARED` skills) and **Offer to Teach** (`NEEDED` skills) workflows from Skill Details (`/skills/:id`) and Mutually Accepted Match Details (`/dashboard/matches/:id`) via `LearningRequestFormDialog` (React Hook Form + Zod) displaying real backend credit cost and available wallet balance
- Built Learning Requests Workspace (`/dashboard/learning-requests`) with incoming/outgoing/active/completed/history tabs, search, type filter, sorting, pagination, and quick Accept/Reject/Cancel actions
- Built Learning Request Details (`/dashboard/learning-requests/:id`) displaying roles (`learner`/`provider`), escrow reservation status, arrangement timeline, dual completion confirmation indicators, and role/state-gated lifecycle actions (`Accept`, `Reject`, `Cancel`, `Start Learning`, `Confirm Completion`, `Report Dispute`)
- Built Credit Wallet (`/dashboard/credits`) and Immutable Ledger History (`/dashboard/credits/transactions`) displaying available, reserved, total owned, lifetime earned/spent credits, public policy rules, and type/date filters (strictly non-monetary)
- Extended `DashboardLayout` header with a live available-credits badge, activated `Learning Requests` and `Credits` sidebar routes, updated `DashboardOverviewPage` metrics, and extended notification icons/deep-links for all STEP 05 events

**STEP 06 Completed:**
- Upgraded `DashboardLayout` with grouped navigation (`Overview`, `Skill Management`, `Learning Management`, `Account & Credits`, plus unavailable `Upcoming Features`), desktop collapse toggle, mobile drawer, dynamic title/breadcrumbs, live credit badge, notification bell, and user dropdown menu
- Rebuilt `DashboardOverviewPage` (`/dashboard`) around the consolidated `GET /api/v1/dashboard/overview` endpoint (reducing initial overview queries from 9 independent fetches to 1 overview + analytics/recommendations/activity), adding `DashboardQuickActions`, `ProfileCompletionCard`, `RecommendedSkills`, `LearningProgress`, and lazy-loaded interactive SVG charts
- Built `MyLearningPage` (`/dashboard/my-learning`), `MyTeachingPage` (`/dashboard/my-teaching`), `AnalyticsPage` (`/dashboard/analytics`), and `ActivityPage` (`/dashboard/activity`) with date-range filtering, UTC-bucketed charts, chronological grouping, and status-based progress tracking
- Added multi-tab `navigator.locks` + in-memory `BroadcastChannel` refresh coordination (`src/lib/apiClient.ts`) preserving strict single-use backend refresh rotation and cross-tab logout cache clearing

**STEP 07 Completed:**
- Integrated singleton `socket.io-client` (`src/lib/socketClient.ts`) + `SocketProvider` (`src/providers/SocketProvider.tsx`) reading in-memory JWT access tokens, handling `ACCESS_TOKEN_EXPIRED` token refresh + reconnect cache recovery, live notifications (`notification:new` / `notification:updated` / `notification:unread-updated`), multi-tab unread message sync, monotonic receipt progression, and live presence updates
- Built private messaging workspace (`MessagesPage` at `/dashboard/messages` & `/dashboard/messages/:conversationId`), `ConversationListPanel` (`All` / `Unread` / `Archived`, search, presence indicator, unread badge, muted icon), `MessageThreadPanel` (optimistic `SENDING -> SENT -> DELIVERED -> READ` / `FAILED` bubbles with retry, cursor "Load Older Messages", typing indicator, read-only eligibility banner, archive/mute controls, info sidebar, mobile back navigation), and `StartConversationButton`
- Activated `Messages` in `DashboardLayout` sidebar & compact header with live unread badge, upgraded `useNotificationsQuery` polling to fallback-only while disconnected, and integrated messaging CTAs on `MatchDetailsPage`, `LearningRequestDetailsPage`, `PublicProfilePage`, and `DashboardOverviewPage`

**STEP 08 Completed:**
- Replaced upcoming placeholders in `DashboardLayout` with live `Sessions` (`/dashboard/sessions`) and `Learning Videos` (`/dashboard/videos`) navigation plus top header `Learning Videos` link on public `Navbar`
- Built session scheduling workspace (`SessionsPage`, `CreateSessionPage`, `SessionDetailsPage`, responsive Monthly/Weekly `SessionCalendar`, `SessionCard`, `SessionStatusBadge`) featuring `Create Google Meet Link` CTA (`https://meet.google.com/`), client-side Meet URL & IANA timezone (`Asia/Dhaka` / auto-detected) formatting, `Join Meeting` action, reschedule proposals & partner confirmations, and dual completion confirmation
- Built Cloudinary direct-upload & video learning UI (`VideoUploadPage` with drag-and-drop & `XMLHttpRequest` progress/cancel, `VideosLibraryPage` with `Continue Watching`, `Shared With Me`, and `My Videos` tabs, `DashboardVideoWatchPage`, public `/learning-videos` & `/learning-videos/:id`, and HTML5 `VideoPlayerPanel` with resume & throttled watch progress)
- Integrated session & shared video cards into `MatchDetailsPage`, `LearningRequestDetailsPage`, `DashboardOverviewPage`, `DashboardQuickActions`, `RoleLearningWorkspace`, live Socket.IO `session:*` / `video:*` cache invalidation, and STEP 08 notification icons/deep-links

**STEP 09 Completed:**
- Built accessible STEP 09 review & reputation UI (`StarRating` with hover/keyboard/screen-reader support, `RatingDistribution`, `ReviewSummary`, `ReputationBadge`, `ReviewForm` dialog with optional criteria & character counter, `ReviewCard` with edit/withdraw/response/report controls, `ReportReviewDialog`, and `ArrangementReviewActionPanel`)
- Added Reviews & Reputation dashboard (`/dashboard/reviews` via `ReviewsDashboardPage`) with Received, Written, and Pending Reviews tabs, filters, and live reputation stats, plus activated `Reviews` in `DashboardLayout` & `DashboardQuickActions`
- Integrated verified ratings (`top_rated` sort, card averages, skill distributions) into `ExploreSkillsPage`, `SkillCard`, and `SkillDetailPage`; separate teaching & learning reputations + badges into `PublicProfilePage` (`/users/:id`); review eligibility panels into `LearningRequestDetailsPage`, `SessionDetailsPage`, `MatchDetailsPage`, and `My Learning` / `My Teaching`; Section 15 on `DashboardOverviewPage`; and real-time `review:*` / `reputation:updated` cache invalidation in `SocketProvider`

**STEP 10 Completed:**
- Built lazy-loaded Administrator Console under `/admin/*` using dedicated dark-slate `AdminLayout` (`AdminOverviewPage`, `AdminMembersPage`, `AdminMemberDetailsPage`, `AdminSkillsPage`, `AdminCategoriesPage`, `AdminMatchesPage`, `AdminLearningRequestsPage`, `AdminCreditsPage`, `AdminDisputesPage`, `AdminSessionsPage`, `AdminVideosPage`, `AdminReviewsPage`, `AdminReportsPage`, `AdminAnnouncementsPage`, `AdminAuditLogsPage`, `AdminSystemHealthPage`, `AdminSettingsPage`, `AdminProfileSecurityPage`, and `AdminLoginPage`)
- Added role-gated `Admin Console` sidebar link for verified `ADMIN` accounts, member-side `ReportTargetModal` triggers on profiles/skills/videos, `AnnouncementBanner` on dashboard & public homepage, dispute outcome visibility in `LearningRequestDetailsPage`, Socket.IO admin/credit/dispute/announcement invalidation, and [`docs/admin-dashboard.md`](./docs/admin-dashboard.md)

**STEP 11 Completed:**
- Optimized bundle delivery (`vite.config.ts` vendor splitting, full route/layout lazy loading, conditional authenticated `SocketProvider` & `NotificationBell`, and decoupling `AnnouncementBanner` via [`src/features/platform/usePlatformQuery.ts`](./src/features/platform/usePlatformQuery.ts)), reducing compressed homepage JS transfer from `325.14 kB` gzip (`1,195.30 kB` raw single bundle) to `190.12 kB` gzip (`575.87 kB` decoded) with zero `socket` or `admin` chunks downloaded by guests
- Fixed post-logout observer refetch race in `useLogoutMutation` (`cancelQueries` + `flushSync` session clear before `removeQueries`), hardened `queryClient.ts` against unnecessary 4xx retries, and upgraded [`ErrorBoundary.tsx`](./src/components/shared/ErrorBoundary.tsx)
- Added route-level SEO (`RouteSeoManager.tsx`, `VITE_SITE_URL` config, `public/robots.txt`, `public/sitemap.xml`, Open Graph / Schema.org metadata, `noindex, nofollow` on `/login`, `/register`, `/dashboard*`, `/admin*`) and accessibility polish (layout `#main-content` skip links, `:focus-visible`, `prefers-reduced-motion`, polite Socket.IO reconnect notice)
- Verified production Vite preview (`http://localhost:5173`) across Chrome (8 viewports `320x568`–`1920x1080`, keyboard skip-link, SEO assertions, full member + admin E2E, plus 14-suite Admin E2E) and Microsoft Edge (`158.0.4370.45`) cleanly with zero errors

See [`docs/development-roadmap.md`](./docs/development-roadmap.md), [`docs/ui-design-system.md`](./docs/ui-design-system.md), [`docs/performance-optimization.md`](./docs/performance-optimization.md), [`docs/accessibility-audit.md`](./docs/accessibility-audit.md), [`docs/seo-configuration.md`](./docs/seo-configuration.md), [`docs/final-testing.md`](./docs/final-testing.md), [`docs/deployment-guide.md`](./docs/deployment-guide.md), and [`docs/production-verification.md`](./docs/production-verification.md).

**STEP 12 Deployment Preparation Completed (Awaiting Live Deployment):**
- Added Vercel SPA routing, asset caching, and security header configuration in [`vercel.json`](./vercel.json) (excluding `/assets/`, `/robots.txt`, `/sitemap.xml`, and `/favicon.svg` from SPA rewrites)
- Added Node engine constraint (`>=20.19.0 <25.0.0`) in [`package.json`](./package.json) and production missing-env diagnostics in [`src/config/env.ts`](./src/config/env.ts)
- Authored Vercel deployment & live verification runbooks in [`docs/deployment-guide.md`](./docs/deployment-guide.md) and [`docs/production-verification.md`](./docs/production-verification.md)
