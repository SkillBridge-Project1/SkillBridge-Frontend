# SkillBridge UI Design System (STEP 01 – STEP 09)

## Visual Identity
- **Primary Brand Color:** Indigo (`#4F46E5` / `indigo-600`)
- **Secondary Accent:** Violet (`#7C3AED` / `violet-600`)
- **Surfaces:** Crisp White (`#FFFFFF`) alternating with Light Slate (`#F8FAFC` / `slate-50/70`)
- **Primary Text:** Dark Slate / Navy (`#0F172A` / `slate-900`)
- **Secondary Text:** Slate (`#475569` / `slate-600`)
- **Typography:** `Inter` sans-serif with tight display headings and readable 14px-16px body text

## Reusable UI Primitives (`src/components/ui/`)
- `Button`: Variants (`primary`, `secondary`, `outline`, `ghost`, `soft`) and sizes (`sm`, `md`, `lg`, `icon`)
- `Badge`: Semantic tags (`indigo` for Shared/Active, `violet` for Needed, `emerald` for Earned/Completed, `rose` for Spent/Rejected, `amber` for Held/Disputed, `slate` for Level/Upcoming)
- `Card`: Consistent `rounded-2xl` surface with subtle border and elevation
- `Input`, `Select`, `Label` & `Textarea`: Accessible form controls with `indigo-600` focus rings
- `Skeleton`: Loading placeholders matching card, table, and chart geometry
- `Accordion`: Accessible Radix UI disclosure pattern for FAQs

## Dashboard & Analytics Architecture (`src/components/dashboard/`)
- **Collapsible Shell:** `DashboardLayout` groups routes under Overview, Skill Management, Learning Management (including `Sessions`, `Learning Videos`, and `Messages`), and Account & Credits, paired with desktop collapse toggle, mobile drawer, dynamic page header/breadcrumb, live credit pill, compact `Messages` link, `NotificationBell`, and user account menu.
- **Sessions & Video Learning Components (`src/components/sessions/`, `src/components/videos/`):** `SessionCalendar` (responsive Month & Week grids with color-coded status dots), `SessionCard` (timezone-formatted dates, `Join Meeting` action, quick accept/reject), `VideoCard` (visibility/status badges, real progress bars), and `VideoPlayerPanel` (HTML5 native controls, saved resume prompt, throttled watch-time sync).
- **Ratings & Reputation Components (`src/components/reviews/`):** Accessible `StarRating` (amber star palette, keyboard navigation, ARIA live labels), `RatingDistribution` bars, `ReputationBadge` milestone pills, `ReviewSummary` cards with explicit Unrated states, `ReviewForm` modal, `ReviewCard`, `ReportReviewDialog`, and `ArrangementReviewActionPanel`.
- **Private Messaging Workspace (`src/components/messages/`):** Split-pane desktop layout (`ConversationListPanel` + `MessageThreadPanel`) adapting on mobile (`< lg`) between full-screen inbox and focused conversation view with explicit Back navigation, semantic receipt icons (`MessageStatusIcon`: `Clock`, `Check`, double `CheckCheck` slate/sky, `FAILED` retry pill), read-only eligibility banner, typing dots, and presence indicators.
- **Responsive Accessible SVG Charts:** `LearningActivityChart`, `TeachingActivityChart`, `CreditActivityChart`, `RequestStatusChart` (donut), and `SkillCategoryChart` (horizontal stacked bars) built on `ChartCardFrame` with loading skeletons, explicit empty states, keyboard/hover tooltips, and zero fake data.
- **Progress & Recommendations:** `LearningProgress` maps real lifecycle stage + participant confirmation timestamps without fabricated completion percentages; `ProfileCompletionCard` tracks weighted completion milestones; `RecommendedSkills` displays rule-based explanations.

## State Feedback Standards
- Every backend-connected view provides a loading skeleton, an explicit empty state, and a recoverable error state with retry action.
- Zero fake statistics, fake user counts, or fake ratings are rendered.

## Accessibility, Motion & Recovery Standards (STEP 11)
- All three shells (`PublicLayout`, `DashboardLayout`, `AdminLayout`) include a `Skip to main content` link targeting `<main id="main-content" tabIndex={-1}>`.
- Global `:focus-visible` `2px` `#4f46e5` outline styling and `@media (prefers-reduced-motion: reduce)` animation/scroll overrides live in `src/index.css`.
- `ErrorBoundary` offers both `Try Again` reset and `Return Home` recovery, while `DashboardLayout` renders a polite live banner when Socket.IO reconnects.

## Administrator Console Design System (STEP 10 — `src/layouts/AdminLayout.tsx`, `src/components/admin/`)
- **Separated Shell:** Dark slate sidebar (`bg-slate-950`) paired with a crisp light governance surface (`bg-slate-50`), indigo/violet brand accents, collapsible sidebar/mobile drawer, breadcrumb bar, pending moderation counter, notification bell, and admin profile menu.
- **Reusable Primitives:** `AdminStatCard`, `AdminDataTable` (`overflow-x-auto` localized scrolling + server pagination), `AdminStatusBadge`, `AdminReasonModal`, `AdminAnalyticsCharts`, `AnnouncementBanner`, and `ReportTargetModal`.
